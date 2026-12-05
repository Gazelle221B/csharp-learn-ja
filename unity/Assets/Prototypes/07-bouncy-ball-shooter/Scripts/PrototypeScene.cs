using System.Collections.Generic;
using TMPro;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.Prototypes.BouncyBallShooter
{
    public sealed class PrototypeScene : MonoBehaviour
    {
        readonly List<Transform> ballViews = new List<Transform>();
        readonly List<Transform> bulletViews = new List<Transform>();
        readonly List<Material> materials = new List<Material>();
        Material[] ballMaterials;
        Material cyan, yellow, boundary;
        Game game;
        Transform player, healthBar;
        TextMeshPro scoreText, instructions;
        ParticleSystem explosions;
        VolumeProfile profile;
        int shownHealth;

        Material Material(string name, Color color, bool lit = false)
        {
            var material = new Material(Shader.Find(lit ? "Universal Render Pipeline/Lit" : "Universal Render Pipeline/Unlit"));
            material.name = name;
            material.SetColor("_BaseColor", color);
            if (lit) material.SetFloat("_Smoothness", 0.15f);
            materials.Add(material);
            return material;
        }

        Transform Cube(string name, Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.SetParent(parent, false);
            cube.transform.localPosition = position;
            cube.transform.localScale = scale;
            DestroyImmediate(cube.GetComponent<BoxCollider>());
            cube.GetComponent<Renderer>().sharedMaterial = material;
            return cube.transform;
        }

        TextMeshPro Text(string name, Vector3 position, float size)
        {
            var text = new GameObject(name).AddComponent<TextMeshPro>();
            text.transform.SetParent(transform, false);
            text.transform.localPosition = position;
            text.fontSize = size;
            text.alignment = TextAlignmentOptions.Center;
            text.rectTransform.sizeDelta = new Vector2(26f, 4f);
            text.color = new Color(1f, 0.85f, 0.15f);
            return text;
        }

        public Camera Build(Game owner)
        {
            game = owner;
            cyan = Material("Player cyan", new Color(0f, 4f, 5f));
            yellow = Material("Health yellow", new Color(5f, 4f, 0f));
            boundary = Material("Boundary dark red", new Color(16f / 255f, 0f, 0f));
            ballMaterials = new[] {
                Material("Gray foam", new Color(0.55f, 0.59f, 0.64f), true),
                Material("Red foam", new Color(0.58f, 0.28f, 0.31f), true),
                Material("Green foam", new Color(0.28f, 0.55f, 0.37f), true)
            };
            var camera = new GameObject("Bouncy Camera").AddComponent<Camera>();
            camera.transform.SetParent(transform, false);
            camera.transform.localPosition = new Vector3(0f, 0f, -20f);
            camera.tag = "MainCamera";
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.fieldOfView = 60f;
            camera.nearClipPlane = 1f;
            camera.farClipPlane = 40f;
            camera.allowHDR = true;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;
            var sun = new GameObject("Bouncy Light").AddComponent<Light>();
            sun.transform.SetParent(transform, false);
            sun.transform.rotation = Quaternion.Euler(50f, 45f, 0f);
            sun.type = LightType.Directional;
            sun.intensity = 1.5f;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.white * 0.35f;
            var ambient = new SphericalHarmonicsL2();
            ambient.AddAmbientLight(RenderSettings.ambientLight);
            RenderSettings.ambientProbe = ambient;
            var volume = new GameObject("Bloom and ACES").AddComponent<Volume>();
            volume.transform.SetParent(transform, false);
            volume.isGlobal = true;
            profile = ScriptableObject.CreateInstance<VolumeProfile>();
            profile.Add<Bloom>(true).intensity.Override(0.55f);
            profile.Add<Tonemapping>(true).mode.Override(TonemappingMode.ACES);
            volume.sharedProfile = profile;
            player = new GameObject("Player").transform;
            player.SetParent(transform, false);
            Cube("Body", player, Vector3.zero, new Vector3(0.35f, 0.65f, 0.3f), cyan).localRotation = Quaternion.Euler(0f, 0f, 45f);
            Cube("Back nozzle", player, new Vector3(0f, -0.35f, 0f), new Vector3(0.2f, 0.4f, 0.2f), cyan);
            healthBar = Cube("Health", transform, new Vector3(0f, -9.5f, -2f), new Vector3(10f, 0.1f, 0.1f), yellow);
            scoreText = Text("Score", new Vector3(0f, 9.5f, -2f), 8f);
            instructions = Text("Instructions", new Vector3(0f, 0f, -2f), 8f);
            BuildParticles();
            return camera;
        }

        public void BuildBoundary(Area2D area)
        {
            Vector2 extents = area.Extents;
            Cube("Top boundary", transform, new Vector3(0f, extents.y, -1f), new Vector3(extents.x * 2f, 2.48f, 2.48f), boundary);
            Cube("Bottom boundary", transform, new Vector3(0f, -extents.y, -1f), new Vector3(extents.x * 2f, 2.48f, 2.48f), boundary);
            Cube("Left boundary", transform, new Vector3(-extents.x, 0f, -1f), new Vector3(2.48f, extents.y * 2f, 2.48f), boundary);
            Cube("Right boundary", transform, new Vector3(extents.x, 0f, -1f), new Vector3(2.48f, extents.y * 2f, 2.48f), boundary);
        }

        void BuildParticles()
        {
            explosions = new GameObject("Explosions").AddComponent<ParticleSystem>();
            explosions.transform.SetParent(transform, false);
            explosions.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = explosions.main;
            main.playOnAwake = false;
            main.loop = false;
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            main.startLifetime = new ParticleSystem.MinMaxCurve(0.15f, 0.5f);
            main.startSpeed = new ParticleSystem.MinMaxCurve(2f, 8f);
            main.startSize = new ParticleSystem.MinMaxCurve(0.04f, 0.14f);
            main.startColor = new Color(0.3f, 1f, 1f);
            var emission = explosions.emission;
            emission.rateOverTime = 0f;
            var shape = explosions.shape;
            shape.shapeType = ParticleSystemShapeType.Sphere;
            shape.radius = 0.2f;
            var size = explosions.sizeOverLifetime;
            size.enabled = true;
            size.size = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 1f, 1f, 0f));
            var material = new Material(Resources.Load<Shader>("BouncyParticles"));
            material.SetColor("_Color", new Color(4f, 20f, 20f));
            materials.Add(material);
            var renderer = explosions.GetComponent<ParticleSystemRenderer>();
            renderer.sharedMaterial = material;
            renderer.renderMode = ParticleSystemRenderMode.Mesh;
            renderer.mesh = healthBar.GetComponent<MeshFilter>().sharedMesh;
        }

        void Explode(float2 position, int count)
        {
            explosions.Emit(new ParticleSystem.EmitParams
            {
                position = new Vector3(position.x, position.y, -0.5f), applyShapeToPosition = true
            }, count);
        }

        public void ClearEffects()
        {
            explosions.Clear();
            shownHealth = game.Health;
        }

        public void Visualize(float remaining, float playerAngle, float fraction)
        {
            for (int i = game.Balls.Length - 1; i >= 0; i--)
                if (!game.Balls[i].Alive) game.Balls.RemoveAtSwapBack(i);
            for (int i = game.Bullets.Length - 1; i >= 0; i--)
            {
                BulletState bullet = game.Bullets[i];
                if (bullet.Alive) continue;
                if (bullet.Exploded) Explode(bullet.Position, 50);
                game.Bullets.RemoveAtSwapBack(i);
            }
            for (int i = 0; i < game.Balls.Length; i++)
            {
                if (i == ballViews.Count)
                {
                    var view = new GameObject("Foam ball").transform;
                    view.SetParent(transform, false);
                    for (int child = 0; child < 3; child++)
                        Cube("Foam cube", view, Vector3.zero, Vector3.one * 0.70710678f, ballMaterials[0])
                            .localRotation = Quaternion.Euler(25f + i * 37f, child * 57f + i * 13f, 20f + child * 34f);
                    ballViews.Add(view);
                }
                BallState ball = game.Balls[i];
                Transform item = ballViews[i];
                item.gameObject.SetActive(true);
                float2 position = ball.Position + ball.Velocity * remaining;
                item.localPosition = new Vector3(position.x, position.y, 0f);
                item.localScale = Vector3.one * (2f * Mathf.Min(ball.Radius + remaining, ball.TargetRadius));
                item.Rotate(new Vector3(0.3f, 0.7f, 0.5f), (20f + i % 41) * Time.deltaTime);
                foreach (Renderer renderer in item.GetComponentsInChildren<Renderer>()) renderer.sharedMaterial = ballMaterials[ball.Type % 3];
            }
            for (int i = game.Balls.Length; i < ballViews.Count; i++) ballViews[i].gameObject.SetActive(false);
            for (int i = 0; i < game.Bullets.Length; i++)
            {
                if (i == bulletViews.Count)
                {
                    var material = new Material(Resources.Load<Shader>("BouncyBullet"));
                    materials.Add(material);
                    bulletViews.Add(Cube("Bullet", transform, Vector3.zero, new Vector3(0.2f, 0.3f, 0.2f), material));
                }
                BulletState bullet = game.Bullets[i];
                Transform item = bulletViews[i];
                item.gameObject.SetActive(true);
                float2 position = bullet.Position + bullet.Velocity * remaining;
                item.localPosition = new Vector3(position.x, position.y, 0f);
                item.localRotation = Quaternion.Euler(0f, 0f, -math.degrees(math.atan2(bullet.Velocity.x, bullet.Velocity.y)));
                item.GetComponent<Renderer>().sharedMaterial.SetFloat("_LifeFactor", math.max(0f, bullet.TimeRemaining - remaining));
            }
            for (int i = game.Bullets.Length; i < bulletViews.Count; i++) bulletViews[i].gameObject.SetActive(false);
            player.gameObject.SetActive(game.IsPlaying);
            player.localPosition = game.VisualPlayer(fraction);
            player.localRotation = Quaternion.Euler(0f, 0f, playerAngle);
            healthBar.localScale = new Vector3(Mathf.Max(0f, game.Health), 0.1f, 0.1f);
            scoreText.text = game.HasPlayed ? game.DisplayScore.ToString() : "";
            instructions.gameObject.SetActive(!game.IsPlaying);
            instructions.text = game.HasPlayed ? "GAME OVER" : "SPACE / A TO START\nMOVE: MOUSE / WASD / LEFT STICK\nLOCK AIM: HOLD SPACE / CLICK / RT";
            if (shownHealth > game.Health) Explode(game.PlayerPosition, game.Health <= 0 ? 400 : 100);
            shownHealth = game.Health;
        }

        void OnDestroy()
        {
            foreach (Material material in materials) if (material) Destroy(material);
            if (profile) Destroy(profile);
        }
    }
}
