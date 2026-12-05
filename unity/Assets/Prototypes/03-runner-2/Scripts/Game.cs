using TMPro;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.Prototypes.Runner2
{
    public sealed class Game : MonoBehaviour
    {
        public Runner Runner;
        public TrackingCamera View;
        public SkylineGenerator Obstacles;
        public SkylineGenerator[] Scenery;
        public TextMeshPro Display;
        public ParticleSystem StarField;
        public bool ReadInput = true;
        public int Seed;
        public bool IsPlaying { get; private set; }
        public int Score => Mathf.FloorToInt(Runner.Position.x);
        RunnerInput input;
        [SerializeField] bool built;

        void Start()
        {
            if (!built) BuildScene();
            input = new RunnerInput();
            Display.text = "SPACE / A TO RUN";
            Runner.Body.enabled = false;
            Runner.Lamp.enabled = false;
        }

        void OnDestroy() => input?.Dispose();

        void Update()
        {
            if (!ReadInput) return;
            bool press = input.Pressed;
            if (IsPlaying) Advance(Time.deltaTime, press, input.Released);
            else if (press) StartNewGame();
        }

        public void StartNewGame()
        {
            if (Seed != 0) Random.InitState(Seed);
            StarField.Clear();
            StarField.Emit(100);
            View.Track(Vector2.zero);
            Runner.StartNewGame(Obstacles.StartNewGame(View));
            View.Track(Runner.Position);
            foreach (var generator in Scenery) generator.StartNewGame(View);
            IsPlaying = true;
            Display.text = "0";
        }

        public void Advance(float elapsed, bool pressed = false, bool released = false)
        {
            if (!IsPlaying) return;
            float frameElapsed = elapsed;
            if (pressed) Runner.StartJumping();
            if (released) Runner.EndJumping();
            const float step = 1f / 120f;
            while (elapsed > step && IsPlaying)
            {
                IsPlaying = Runner.Run(step);
                elapsed -= step;
            }
            if (IsPlaying) IsPlaying = Runner.Run(elapsed);
            Runner.UpdateVisualization(frameElapsed);
            View.Track(Runner.Position);
            Display.SetText("{0}", Score);
            Obstacles.FillView(View, Runner.SpeedX * 0.5f, Runner.SpeedX);
            foreach (var generator in Scenery) generator.FillView(View);
        }

        // 空のシーンでも同じ設定を再現できるよう、教材の部品を組み立てます。
        public void BuildScene()
        {
            built = true;
            var cameraObject = new GameObject("Runner Camera");
            cameraObject.transform.SetParent(transform, false);
            var camera = cameraObject.AddComponent<Camera>();
            camera.tag = "MainCamera";
            camera.fieldOfView = 30f;
            camera.farClipPlane = 500f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color(0.018f, 0.028f, 0.075f);
            camera.allowHDR = true;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;
            View = cameraObject.AddComponent<TrackingCamera>();
            View.Track(Vector2.zero);

            var volume = cameraObject.AddComponent<Volume>();
            volume.isGlobal = true;
            var profile = ScriptableObject.CreateInstance<VolumeProfile>();
            volume.sharedProfile = profile;
            var bloom = profile.Add<Bloom>();
            bloom.threshold.Override(0.8f);
            bloom.intensity.Override(0.65f);

            var light = new GameObject("Moon").AddComponent<Light>();
            light.transform.SetParent(transform, false);
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(20f, 330f, 0f);
            light.color = new Color(0.65f, 0.76f, 1f);
            light.intensity = 1.1f;
            light.shadows = LightShadows.Hard;
            RenderSettings.ambientLight = new Color(0.22f, 0.24f, 0.35f);

            Material blue = Material(new Color(0.04f, 0.28f, 0.55f));
            Material yellow = Material(new Color(1f, 0.72f, 0.08f), 3f);
            Material red = Material(new Color(1f, 0.08f, 0.1f), 3f);
            var runnerObject = Cube("Runner", transform, Vector3.zero, Vector3.one, yellow);
            Runner = runnerObject.AddComponent<Runner>();
            Runner.Body = runnerObject.GetComponent<MeshRenderer>();
            Runner.Lamp = runnerObject.AddComponent<Light>();
            Runner.Lamp.type = LightType.Point;
            Runner.Lamp.range = 10f;
            Runner.Lamp.intensity = 8f;
            Runner.Lamp.color = new Color(1f, 0.7f, 0.2f);
            Runner.Lamp.shadows = LightShadows.Hard;
            Runner.Trail = Particles("Trail", runnerObject.transform, yellow, true);
            Runner.Explosion = Particles("Explosion", runnerObject.transform, yellow, false);

            var labelObject = new GameObject("Distance", typeof(TextMeshPro));
            labelObject.transform.SetParent(cameraObject.transform, false);
            labelObject.transform.localPosition = new Vector3(0f, 4.3f, 20f);
            Display = labelObject.GetComponent<TextMeshPro>();
            Display.fontSize = 7f;
            Display.alignment = TextAlignmentOptions.Center;
            Display.rectTransform.sizeDelta = new Vector2(16f, 2f);
            Display.color = new Color(1f, 0.86f, 0.3f);

            var templates = new GameObject("Templates");
            templates.transform.SetParent(transform, false);
            templates.SetActive(false);
            SkylineObject open = Platform(templates.transform, "Open Roof", blue, false);
            SkylineObject roof = Platform(templates.transform, "Low Roof", blue, true);
            SkylineObject bridge = ShortBridge(templates.transform, blue);
            SkylineObject slowdown = Platform(templates.transform, "Slowdown", blue, false);
            slowdown.SlowdownItem = Cube("Red Block", slowdown.transform,
                new Vector3(1f, 0.5f, 0f), Vector3.one, red).transform;
            slowdown.Explosion = Particles("Red Explosion", slowdown.SlowdownItem, red, false);
            // 粒はブロックを隠したあとも見えるよう、足場の子に置きます。
            slowdown.Explosion.transform.SetParent(slowdown.transform, true);
            var gap = new GameObject("Gap").AddComponent<SkylineObject>();
            gap.transform.SetParent(templates.transform, false);
            gap.Opening = new FloatRange(-100f, 100f);
            Obstacles = Generator("Obstacles", new[] { open, roof, slowdown, bridge }, 0f,
                new FloatRange(-4f, 7f), new FloatRange(0f, 5f), new FloatRange(0f, 5f));
            Obstacles.GapPrefab = gap;
            Obstacles.MaxYDifference = 5f;
            Obstacles.SingleSequenceStart = true;
            Scenery = new[] {
                SceneryLayer(templates.transform, "Distant Buildings", 80f, 50f,
                    new FloatRange(5f, 15f), new FloatRange(0f, 0f), new FloatRange(0f, 30f),
                    new Color(0.035f, 0.06f, 0.12f), yellow),
                SceneryLayer(templates.transform, "Middle Buildings", 40f, 25f,
                    new FloatRange(-5f, 1f), new FloatRange(2f, 10f), new FloatRange(20f, 60f),
                    new Color(0.1f, 0.14f, 0.22f), yellow),
                SceneryLayer(templates.transform, "Foreground Buildings", -10f, 3f,
                    new FloatRange(-6f, -4f), new FloatRange(1f, 30f), new FloatRange(0f, 30f),
                    new Color(0.3f, 0.34f, 0.4f), yellow)
            };
            StarField = Stars(cameraObject.transform, yellow);
        }

        SkylineGenerator Generator(string name, SkylineObject[] prefabs, float z,
            FloatRange altitude, FloatRange gap, FloatRange sequence)
        {
            var generator = new GameObject(name).AddComponent<SkylineGenerator>();
            generator.transform.SetParent(transform, false);
            generator.Prefabs = prefabs;
            generator.Distance = z;
            generator.Altitude = altitude;
            generator.GapLength = gap;
            generator.SequenceLength = sequence;
            return generator;
        }

        SkylineGenerator SceneryLayer(Transform parent, string name, float z, float height,
            FloatRange altitude, FloatRange gap, FloatRange sequence, Color color, Material windows)
        {
            var prefabs = new SkylineObject[4];
            Material material = Material(color);
            for (int i = 0; i < prefabs.Length; i++)
            {
                var item = new GameObject(name + i).AddComponent<SkylineObject>();
                item.transform.SetParent(parent, false);
                item.Extents = 3f + i;
                Cube("Building", item.transform, new Vector3(0f, -height * 0.5f, 0f),
                    new Vector3(item.Extents * 2f, height, 4f), material);
                var roof = Cube("Roof Detail", item.transform, new Vector3(0f, 1f, 0f),
                    new Vector3(1f + i, 2f, 2f), material);
                var window = Cube("Window", item.transform, new Vector3(1f, -1.5f, -2.01f),
                    new Vector3(0.35f, 0.65f, 0.05f), windows);
                item.OptionalParts = new[] { roof, window };
                prefabs[i] = item;
            }
            return Generator(name, prefabs, z, altitude, gap, sequence);
        }

        static SkylineObject Platform(Transform parent, string name, Material material, bool roof)
        {
            var platform = new GameObject(name).AddComponent<SkylineObject>();
            platform.transform.SetParent(parent, false);
            platform.Opening = new FloatRange(0f, roof ? 4f : 100f);
            Cube("Floor", platform.transform, new Vector3(0f, -7.5f, 0f), new Vector3(10f, 15f, 4f), material);
            if (roof) Cube("Ceiling", platform.transform, new Vector3(0f, 11.5f, 0f), new Vector3(10f, 15f, 4f), material);
            return platform;
        }

        static SkylineObject ShortBridge(Transform parent, Material material)
        {
            var bridge = new GameObject("Short Bridge").AddComponent<SkylineObject>();
            bridge.transform.SetParent(parent, false);
            bridge.Extents = 2.5f;
            bridge.Opening = new FloatRange(0f, 100f);
            Cube("Deck", bridge.transform, new Vector3(0f, -0.5f, 0f), new Vector3(3f, 1f, 2f), material);
            Cube("Left Support", bridge.transform, new Vector3(-2f, -7.5f, 0f), new Vector3(1f, 15f, 2f), material);
            Cube("Right Support", bridge.transform, new Vector3(2f, -7.5f, 0f), new Vector3(1f, 15f, 2f), material);
            for (int i = 1; i <= 3; i++)
                Cube("Beam", bridge.transform, new Vector3(0f, -3f * i, 0f), new Vector3(3f, 0.5f, 0.5f), material);
            return bridge;
        }

        static Material Material(Color color, float glow = 0f)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0f);
            if (glow > 0f)
            {
                material.EnableKeyword("_EMISSION");
                material.SetColor("_EmissionColor", color * glow);
            }
            return material;
        }

        static GameObject Cube(string name, Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.SetParent(parent, false);
            cube.transform.localPosition = position;
            cube.transform.localScale = scale;
            DestroyImmediate(cube.GetComponent<BoxCollider>());
            cube.GetComponent<MeshRenderer>().sharedMaterial = material;
            return cube;
        }

        static ParticleSystem Particles(string name, Transform parent, Material material, bool trail)
        {
            var particles = new GameObject(name).AddComponent<ParticleSystem>();
            particles.transform.SetParent(parent, false);
            particles.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = particles.main;
            main.playOnAwake = false;
            main.maxParticles = 100;
            main.startLifetime = trail ? 0.45f : 0.8f;
            main.startSpeed = trail ? 0f : 6f;
            main.startSize = 0.12f;
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            var emission = particles.emission;
            emission.enabled = trail;
            emission.rateOverTime = 70f;
            var shape = particles.shape;
            shape.shapeType = ParticleSystemShapeType.Sphere;
            shape.radius = 0.25f;
            var renderer = particles.GetComponent<ParticleSystemRenderer>();
            renderer.renderMode = ParticleSystemRenderMode.Mesh;
            renderer.mesh = parent.GetComponent<MeshFilter>() ? parent.GetComponent<MeshFilter>().sharedMesh : CubeMesh();
            renderer.sharedMaterial = material;
            return particles;
        }

        static Mesh CubeMesh()
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            Mesh mesh = cube.GetComponent<MeshFilter>().sharedMesh;
            DestroyImmediate(cube);
            return mesh;
        }

        static ParticleSystem Stars(Transform camera, Material material)
        {
            var stars = Particles("Stars", camera, material, false);
            var main = stars.main;
            main.simulationSpace = ParticleSystemSimulationSpace.Local;
            main.startLifetime = new ParticleSystem.MinMaxCurve(1f, 10f);
            main.startSize = new ParticleSystem.MinMaxCurve(0.1f, 1f);
            main.startSpeed = 0f;
            main.loop = false;
            main.ringBufferMode = ParticleSystemRingBufferMode.LoopUntilReplaced;
            var shape = stars.shape;
            shape.shapeType = ParticleSystemShapeType.Box;
            shape.position = new Vector3(0f, 40f, 300f);
            shape.scale = new Vector3(280f, 80f, 0f);
            var colors = stars.colorOverLifetime;
            colors.enabled = true;
            var gradient = new Gradient();
            gradient.SetKeys(new[] { new GradientColorKey(Color.white, 0f),
                new GradientColorKey(Color.black, 0.5f), new GradientColorKey(Color.white, 1f) },
                new[] { new GradientAlphaKey(1f, 0f), new GradientAlphaKey(1f, 1f) });
            colors.color = gradient;
            return stars;
        }
    }
}
