extends Node3D

var player := CharacterBody3D.new()
var cam := Camera3D.new()
var move_id := -1
var look_id := -1
var origin := Vector2.ZERO
var stick := Vector2.ZERO

func _ready():
	seed(7)
	var env := Environment.new()
	var sky := Sky.new()
	sky.sky_material = ProceduralSkyMaterial.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.fog_enabled = true
	env.fog_density = 0.004
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-50, 35, 0)
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 60
	add_child(sun)
	slab(Vector3(0, -0.5, 0), Vector3(240, 1, 240), Color(0.22, 0.33, 0.15))
	for x in [-24, 24]:
		slab(Vector3(x, 0.02, 0), Vector3(8, 0.04, 240), Color(0.12, 0.12, 0.13))
		slab(Vector3(0, 0.03, x), Vector3(240, 0.04, 8), Color(0.12, 0.12, 0.13))
	for x in [-10, 10]:
		for z in [-10, 10]:
			building("apartment", Vector3(x, 0, z), Vector3(12, 16, 10))
	for i in range(-2, 3):
		building("house", Vector3(i * 15, 0, 40), Vector3(8, 6.4, 7))
		building("house", Vector3(i * 15, 0, -40), Vector3(8, 6.4, 7))
	for z in [-12, 12]:
		building("tower", Vector3(44, 0, z), Vector3(15, 32, 15))
	for i in 160:
		var p := Vector3(randf_range(-110, 110), 0, randf_range(-110, 110))
		if abs(p.x) > 55 or abs(p.z) > 52:
			model("rock" if i % 8 == 0 else "pine", p).rotation.y = randf() * TAU
	var shape := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.height = 1.8
	capsule.radius = 0.4
	shape.shape = capsule
	shape.position.y = 0.9
	player.add_child(shape)
	cam.position.y = 1.65
	player.add_child(cam)
	player.position = Vector3(0, 0.1, 28)
	add_child(player)

func model(n: String, p: Vector3) -> Node3D:
	var m: Node3D = load("res://models/%s.glb" % n).instantiate()
	m.position = p
	add_child(m)
	return m

func solid(p: Vector3, s: Vector3):
	var body := StaticBody3D.new()
	var c := CollisionShape3D.new()
	var b := BoxShape3D.new()
	b.size = s
	c.shape = b
	body.add_child(c)
	body.position = p
	add_child(body)

func building(n: String, p: Vector3, s: Vector3):
	model(n, p)
	solid(p + Vector3(0, s.y / 2, 0), s)

func slab(p: Vector3, s: Vector3, color: Color):
	var mi := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = s
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mesh.material = mat
	mi.mesh = mesh
	mi.position = p
	add_child(mi)
	if s.y >= 1:
		solid(p, s)

func _input(e):
	if e is InputEventScreenTouch:
		if e.pressed:
			if e.position.x < get_viewport().get_visible_rect().size.x / 2:
				move_id = e.index
				origin = e.position
			else:
				look_id = e.index
		elif e.index == move_id:
			move_id = -1
			stick = Vector2.ZERO
		elif e.index == look_id:
			look_id = -1
	elif e is InputEventScreenDrag:
		if e.index == move_id:
			stick = ((e.position - origin) / 90.0).limit_length(1.0)
		elif e.index == look_id:
			player.rotation.y -= e.relative.x * 0.005
			cam.rotation.x = clamp(cam.rotation.x - e.relative.y * 0.004, -1.3, 1.3)

func _physics_process(dt):
	var dir := player.transform.basis * Vector3(stick.x, 0, stick.y)
	player.velocity.x = dir.x * 7
	player.velocity.z = dir.z * 7
	player.velocity.y = 0.0 if player.is_on_floor() else player.velocity.y - 18 * dt
	player.move_and_slide()
