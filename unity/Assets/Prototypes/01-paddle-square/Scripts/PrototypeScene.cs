using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.Prototypes.PaddleSquare
{
    public sealed class PrototypeScene : MonoBehaviour
    {
        readonly List<Object> generated = new List<Object>();

        public static void Build(Game game)
        {
            var scene = game.gameObject.AddComponent<PrototypeScene>();
            scene.Create(game);
        }

        Material Material(string name, Color color, Color glow)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            material.name = name;
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0f);
            material.EnableKeyword("_EMISSION");
            material.SetColor("_EmissionColor", glow);
            generated.Add(material);
            return material;
        }

        GameObject Cube(string name, Vector3 position, Vector3 scale, Material material)
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.SetParent(transform, false);
            cube.transform.localPosition = position;
            cube.transform.localScale = scale;
            // 判定は数で行うので、物理エンジンの衝突は使いません。
            DestroyImmediate(cube.GetComponent<BoxCollider>());
            cube.GetComponent<MeshRenderer>().sharedMaterial = material;
            return cube;
        }

        TextMeshPro Text(string name, float z, float fontSize)
        {
            var item = new GameObject(name).AddComponent<TextMeshPro>();
            item.transform.SetParent(transform, false);
            item.transform.localPosition = new Vector3(0f, -0.51f, z);
            item.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            item.rectTransform.sizeDelta = new Vector2(20f, 6f);
            item.fontSize = fontSize;
            item.alignment = TextAlignmentOptions.Center;
            if (item.fontSharedMaterial) item.fontMaterial.SetColor("_FaceColor", new Color(8f, 6f, 0f, 1f));
            return item;
        }

        void Create(Game game)
        {
            var walls = Material("Arena", new Color(0.3f, 0.3f, 0.3f), Color.black);
            var paddles = Material("Paddle", Color.white, Color.black);
            var ballMaterial = Material("Ball", Color.yellow, new Color(8f, 6f, 0f));
            Cube("West", new Vector3(-10.5f, 0f, 0f), new Vector3(1f, 1f, 20f), walls);
            Cube("East", new Vector3(10.5f, 0f, 0f), new Vector3(1f, 1f, 20f), walls);
            var bottomGoal = Cube("Bottom Goal", new Vector3(0f, 0f, -10.5f), new Vector3(20f, 1f, 1f), walls);
            var topGoal = Cube("Top Goal", new Vector3(0f, 0f, 10.5f), new Vector3(20f, 1f, 1f), walls);
            for (int x = -1; x <= 1; x += 2)
                for (int z = -1; z <= 1; z += 2)
                    Cube("Corner", new Vector3(x * 10.5f, 0.5f, z * 10.5f), Vector3.one * 2f, walls);

            var bottom = Cube("Bottom Paddle", new Vector3(0f, 0f, -10.5f), new Vector3(8f, 1.1f, 1.1f), paddles).AddComponent<Paddle>();
            var top = Cube("Top Paddle", new Vector3(0f, 0f, 10.5f), new Vector3(8f, 1.1f, 1.1f), paddles).AddComponent<Paddle>();
            bottom.Configure(false, 1f, 10f, Text("Bottom Score", -5f, 72f), topGoal.GetComponent<MeshRenderer>(), new Color(0f, 8f, 0f));
            top.Configure(true, 3.5f, 5f, Text("Top Score", 5f, 72f), bottomGoal.GetComponent<MeshRenderer>(), new Color(8f, 0f, 0f));
            var ball = Cube("Ball", Vector3.zero, Vector3.one, ballMaterial).AddComponent<Ball>();
            var light = new GameObject("Ball Light").AddComponent<Light>();
            light.transform.SetParent(ball.transform, false);
            light.type = LightType.Point;
            light.color = Color.yellow;
            light.intensity = 20f;
            light.range = 100f;
            var sparks = new Material(Resources.Load<Shader>("PaddleSquareParticles"));
            generated.Add(sparks);
            var bounce = Particles("Bounce", sparks, ParticleSystemShapeType.Cone, 0.5f, 1f);
            var start = Particles("Start", sparks, ParticleSystemShapeType.Sphere, 0.5f, 1.5f);
            var trail = Particles("Trail", sparks, ParticleSystemShapeType.Box, 1f, 1.25f);
            var main = trail.main;
            main.startSpeed = 0f;
            main.loop = true;
            var emission = trail.emission;
            emission.rateOverDistance = 2f;
            ball.ConfigureEffects(bounce, start, trail);

            var cameraObject = new GameObject("Paddle Camera");
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 20f, -19f);
            cameraObject.transform.localRotation = Quaternion.Euler(50f, 0f, 0f);
            var camera = cameraObject.AddComponent<Camera>();
            camera.tag = "MainCamera";
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = true;
            camera.fieldOfView = 60f;
            var data = camera.GetUniversalAdditionalCameraData();
            data.renderPostProcessing = true;
            data.antialiasing = AntialiasingMode.FastApproximateAntialiasing;
            var lively = cameraObject.AddComponent<LivelyCamera>();
            var volume = new GameObject("Bloom and ACES").AddComponent<Volume>();
            volume.transform.SetParent(transform, false);
            volume.isGlobal = true;
            var profile = ScriptableObject.CreateInstance<VolumeProfile>();
            generated.Add(profile);
            var bloom = profile.Add<Bloom>(true);
            bloom.intensity.Override(1f);
            bloom.highQualityFiltering.Override(true);
            var tonemapping = profile.Add<Tonemapping>(true);
            tonemapping.mode.Override(TonemappingMode.ACES);
            volume.sharedProfile = profile;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.white * 0.55f;
            // 実行時に作るシーンでも、Lit が読む周囲の明るさをすぐ渡します。
            var ambient = new SphericalHarmonicsL2();
            ambient.AddAmbientLight(RenderSettings.ambientLight);
            RenderSettings.ambientProbe = ambient;
            game.Connect(ball, bottom, top, lively, Text("Countdown", 0f, 32f));
        }

        ParticleSystem Particles(string name, Material material, ParticleSystemShapeType type,
            float minimumLifetime, float maximumLifetime)
        {
            var system = new GameObject(name).AddComponent<ParticleSystem>();
            system.transform.SetParent(transform, false);
            system.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = system.main;
            main.playOnAwake = false;
            main.loop = false;
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            main.startLifetime = new ParticleSystem.MinMaxCurve(minimumLifetime, maximumLifetime);
            main.startSpeed = new ParticleSystem.MinMaxCurve(2f, 4f);
            main.startSize = 0.5f;
            var emission = system.emission;
            emission.rateOverTime = 0f;
            var shape = system.shape;
            shape.shapeType = type;
            shape.angle = 45f;
            shape.radius = 0.5f;
            var colors = system.colorOverLifetime;
            colors.enabled = true;
            var gradient = new Gradient();
            gradient.SetKeys(new[] { new GradientColorKey(Color.yellow, 0f), new GradientColorKey(Color.red, 1f) },
                new[] { new GradientAlphaKey(0f, 0f), new GradientAlphaKey(1f, 0.1f), new GradientAlphaKey(0f, 1f) });
            colors.color = gradient;
            var size = system.sizeOverLifetime;
            size.enabled = true;
            size.size = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 1f, 1f, 0f));
            var renderer = system.GetComponent<ParticleSystemRenderer>();
            renderer.renderMode = ParticleSystemRenderMode.Mesh;
            renderer.mesh = GetComponentInChildren<MeshFilter>().sharedMesh;
            renderer.sharedMaterial = material;
            return system;
        }

        void OnDestroy()
        {
            foreach (Object item in generated)
                if (item) Destroy(item);
        }
    }
}
