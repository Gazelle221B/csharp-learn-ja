using TMPro;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Random = UnityEngine.Random;

namespace CSharpLearn.Prototypes.Maze2
{
    public enum GameState { Waiting, Playing, Won, Lost }

    public sealed class Game : MonoBehaviour
    {
        public int2 Size = new int2(20, 20);
        public int Seed = 123;
        [Range(0f, 1f)] public float PickLastProbability = 0.5f;
        [Range(0f, 1f)] public float OpenDeadEndProbability = 0.5f;
        [Range(0f, 1f)] public float OpenArbitraryProbability = 0.25f;
        public bool AutomaticUpdate = true;
        public GameState State { get; private set; }
        public Maze Layout => maze;
        public Scent Trail => scent;
        public Agent[] Agents { get; private set; }
        public Transform Player => controller.transform;
        public Camera Eye { get; private set; }
        public MazeVisualization Visualization { get; private set; }
        public string Message => display.text;
        Maze maze;
        Scent scent;
        MazeInput input;
        CharacterController controller;
        TextMeshPro display;
        Vector2 eyeAngles;
        Volume volume;

        void Awake()
        {
            input = new MazeInput();
            RenderSettings.ambientLight = Color.black;
            RenderSettings.ambientIntensity = 0f;
            RenderSettings.reflectionIntensity = 0f;
            Visualization = new GameObject("Maze cells").AddComponent<MazeVisualization>();
            Visualization.transform.SetParent(transform);
            controller = new GameObject("Player", typeof(CharacterController)).GetComponent<CharacterController>();
            controller.transform.SetParent(transform);
            controller.skinWidth = 0.04f;
            controller.minMoveDistance = 0f;
            controller.center = new Vector3(0f, 0.8f, 0f);
            controller.radius = 0.3f;
            controller.height = 1.6f;
            Eye = Camera.main;
            if (!Eye) Eye = new GameObject("Main Camera", typeof(Camera)).GetComponent<Camera>();
            Eye.transform.SetParent(Player, false);
            Eye.transform.localPosition = new Vector3(0, 1.5f, 0);
            Eye.nearClipPlane = 0.15f;
            Eye.backgroundColor = Color.black;
            Eye.clearFlags = CameraClearFlags.SolidColor;
            var cameraData = Eye.GetUniversalAdditionalCameraData();
            cameraData.renderPostProcessing = true;
            var lamp = new GameObject("Player lamp", typeof(Light)).GetComponent<Light>();
            lamp.transform.SetParent(Eye.transform, false);
            lamp.type = LightType.Point;
            lamp.range = 12f;
            lamp.intensity = 2.5f;
            lamp.color = new Color(1f, 0.95f, 0.77f);
            display = new GameObject("Message", typeof(TextMeshPro)).GetComponent<TextMeshPro>();
            display.transform.SetParent(Eye.transform, false);
            display.transform.localPosition = new Vector3(0, 0, 5);
            display.rectTransform.sizeDelta = new Vector2(6.4f, 3.4f);
            display.fontSize = 4f;
            display.enableAutoSizing = true;
            display.fontSizeMin = 1f;
            display.fontSizeMax = 4f;
            display.alignment = TextAlignmentOptions.Center;
            display.text = "PRESS SPACE / A";
            Agents = new[] { CreateAgent("RED", Color.red, 2.5f, 0.75f, false),
                CreateAgent("BLUE", new Color(0.1f, 0.3f, 1f), 1.5f, 0.75f, false),
                CreateAgent("YELLOW", Color.yellow, 0.5f, 0.5f, true) };
            volume = new GameObject("Bloom", typeof(Volume)).GetComponent<Volume>();
            volume.transform.SetParent(transform);
            volume.isGlobal = true;
            volume.profile = ScriptableObject.CreateInstance<VolumeProfile>();
            var bloom = volume.profile.Add<Bloom>();
            bloom.intensity.Override(0.7f);
            bloom.threshold.Override(1f);
            var tonemapping = volume.profile.Add<Tonemapping>();
            tonemapping.mode.Override(TonemappingMode.ACES);
        }
        void LateUpdate()
        {
            if (!Eye || !display) return;
            float height = 10f * Mathf.Tan(Eye.fieldOfView * 0.5f * Mathf.Deg2Rad);
            display.rectTransform.sizeDelta = new Vector2(height * Eye.aspect * 0.86f, height * 0.6f);
        }
        Agent CreateAgent(string name, Color color, float speed, float size, bool goal)
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.SetParent(transform);
            cube.transform.localScale = Vector3.one * size;
            Destroy(cube.GetComponent<Collider>());
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color * 10f);
            var renderer = cube.GetComponent<Renderer>();
            renderer.material = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            var light = cube.AddComponent<Light>();
            light.type = LightType.Point;
            light.color = color;
            light.range = 6f;
            light.intensity = 2f;
            light.shadows = LightShadows.Hard;
            var particles = cube.AddComponent<ParticleSystem>();
            particles.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = particles.main;
            main.startLifetime = 30f;
            main.startSpeed = 0f;
            main.startSize = 0.06f;
            main.startColor = color;
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            var emission = particles.emission;
            emission.rateOverTime = 0;
            emission.rateOverDistance = 1f;
            var shape = particles.shape;
            shape.shapeType = ParticleSystemShapeType.Box;
            shape.scale = Vector3.one * 0.25f;
            var fade = particles.colorOverLifetime;
            fade.enabled = true;
            var gradient = new Gradient();
            gradient.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(Color.white, 1) },
                new[] { new GradientAlphaKey(1f, 0), new GradientAlphaKey(0f, 1) });
            fade.color = gradient;
            var particleRenderer = particles.GetComponent<ParticleSystemRenderer>();
            particleRenderer.renderMode = ParticleSystemRenderMode.Mesh;
            particleRenderer.mesh = cube.GetComponent<MeshFilter>().sharedMesh;
            var particleMaterial = new Material(Shader.Find("Universal Render Pipeline/Particles/Unlit"));
            particleMaterial.SetColor("_BaseColor", color * 2f);
            particleMaterial.SetFloat("_Surface", 1f);
            particleMaterial.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            particleMaterial.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
            particleMaterial.SetFloat("_ZWrite", 0f);
            particleMaterial.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            particleMaterial.renderQueue = (int)RenderQueue.Transparent;
            particleRenderer.sharedMaterial = particleMaterial;
            var agent = cube.AddComponent<Agent>();
            agent.Speed = speed;
            agent.IsGoal = goal;
            agent.TriggerMessage = goal ? "YOU CAUGHT YELLOW" : name + " CAUGHT YOU";
            cube.SetActive(false);
            return agent;
        }
        void Update()
        {
            if (!AutomaticUpdate) return;
            if (State != GameState.Playing)
            {
                if (input.StartPressed) StartNewGame();
                else return;
            }
            MovePlayer(input.Move, input.Look, input.MouseDelta, Time.deltaTime);
            Step(Time.deltaTime);
        }
        public void StartNewGame()
        {
            ReleaseData();
            Size = math.max(Size, 4);
            maze = new Maze(Size);
            uint seed = Seed == 0 ? (uint)Random.Range(1, int.MaxValue) : (uint)Seed;
            new GenerateMazeJob { Maze = maze, Seed = seed, PickLastProbability = PickLastProbability,
                OpenDeadEndProbability = OpenDeadEndProbability, OpenArbitraryProbability = OpenArbitraryProbability }.Schedule().Complete();
            new FindDiagonalPassagesJob { Maze = maze }.Schedule().Complete();
            scent = new Scent(maze.Length);
            Visualization.Visualize(maze);
            if (Seed != 0) Random.InitState(Seed);
            TeleportPlayer(maze.Index(new int2(Random.Range(0, Size.x / 4), Random.Range(0, Size.y / 4))),
                Random.Range(0f, 360f));
            int2 half = Size / 2;
            foreach (var agent in Agents)
            {
                int2 p = new int2(Random.Range(0, Size.x), Random.Range(0, Size.y));
                if (p.x < half.x && p.y < half.y)
                {
                    if (Random.value < 0.5f) p.x += half.x;
                    else p.y += half.y;
                }
                agent.StartNewGame(maze, maze.Index(p));
                agent.GetComponent<ParticleSystem>().Play();
            }
            State = GameState.Playing;
            display.gameObject.SetActive(false);
        }
        public void TeleportPlayer(int cell, float yaw = 0f)
        {
            controller.enabled = false;
            Player.position = maze.Position(cell);
            controller.enabled = true;
            eyeAngles = new Vector2(yaw, 10f);
            Eye.transform.localRotation = Quaternion.Euler(eyeAngles.y, eyeAngles.x, 0f);
        }
        public void MovePlayer(Vector2 move, Vector2 look, Vector2 mouseDelta, float deltaTime)
        {
            eyeAngles += new Vector2(look.x, -look.y) * (180f * deltaTime)
                + new Vector2(mouseDelta.x, -mouseDelta.y) * 0.15f;
            eyeAngles.x = Mathf.Repeat(eyeAngles.x, 360f);
            eyeAngles.y = Mathf.Clamp(eyeAngles.y, -45f, 45f);
            Eye.transform.localRotation = Quaternion.Euler(eyeAngles.y, eyeAngles.x, 0f);
            Vector3 movement = Quaternion.Euler(0, eyeAngles.x, 0) * new Vector3(move.x, 0, move.y);
            controller.SimpleMove(Vector3.ClampMagnitude(movement, 1f) * 4f);
        }
        public static bool IsCaught(Vector3 player, Vector3 agent) =>
            new Vector2(player.x - agent.x, player.z - agent.z).sqrMagnitude < 1f;
        public void Step(float deltaTime)
        {
            if (State != GameState.Playing) return;
            var current = scent.Disperse(maze, maze.WorldIndex(Player.position), deltaTime);
            foreach (var agent in Agents)
            {
                if (!IsCaught(Player.position, agent.Move(current, deltaTime))) continue;
                State = agent.IsGoal ? GameState.Won : GameState.Lost;
                display.text = agent.TriggerMessage + "\nSPACE / A TO RESTART";
                display.gameObject.SetActive(true);
                foreach (var other in Agents) other.gameObject.SetActive(false);
                Visualization.Recycle();
                ReleaseData();
                break;
            }
        }
        void ReleaseData()
        {
            if (maze.IsCreated) maze.Dispose();
            maze = default;
            scent?.Dispose();
            scent = null;
        }
        void OnDestroy()
        {
            input?.Dispose();
            ReleaseData();
            if (volume && volume.profile) Destroy(volume.profile);
            if (Agents != null) foreach (var agent in Agents)
                if (agent)
                {
                    Destroy(agent.GetComponent<Renderer>().sharedMaterial);
                    Destroy(agent.GetComponent<ParticleSystemRenderer>().sharedMaterial);
                }
        }
    }
}
