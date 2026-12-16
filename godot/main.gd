extends Node3D

var player := CharacterBody3D.new()
var cam := Camera3D.new()
var info := Label.new()
var move_id := -1
var look_id := -1
var origin := Vector2.ZERO
var stick := Vector2.ZERO
var loaded := 0

func _ready():
	seed(7)
	var env := Environment.new()
	var sky := Sky.new()
	sky.sky_material = ProceduralSkyMaterial.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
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
			model("rock" if i % 8 == 0 else "pine", p)
	var shape := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.height = 1.8
	capsule.radius = 0.4
	shape.shape = capsule
	shape.position.y = 0.9
	player.add_child(shape)
	cam.position.y = 1.65
	player.add_child(cam)
	player.position = Vector3(0, 0.05, 28)
	player.motion_mode = CharacterBody3D.MOTION_MODE_FLOATING
	add_child(player)
	cam.make_current()
	var ui := CanvasLayer.new()
	info.position = Vector2(20, 20)
	info.add_theme_font_size_override("font_size", 28)
	ui.add_child(info)
	add_child(ui)

func model(n: String, p: Vector3):
	var scene = load("res://models/%s.glb" % n)
	if scene == null:
		return
	var m: Node3D = scene.instantiate()
	m.position = p
	add_child(m)
	loaded += 1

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

func _physics_process(_dt):
	var dir := player.transform.basis * Vector3(stick.x, 0, stick.y)
	player.velocity = Vector3(dir.x * 7, 0, dir.z * 7)
	player.move_and_slide()
	player.position.y = 0.05
	info.text = "v2 | models %d | pos %d, %.1f, %d | fps %d" % [loaded, player.position.x, player.position.y, player.position.z, Engine.get_frames_per_second()]
