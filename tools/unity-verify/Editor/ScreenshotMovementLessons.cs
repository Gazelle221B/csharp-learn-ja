using System.Collections.Generic;
using System.Reflection;
using CSharpLearn.Movement;
using UnityEditor;
using UnityEditorInternal;
using UnityEngine;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static partial class ScreenshotMovementLessons
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            const string sliding = "movement/01-sliding-a-sphere/";
            yield return new Screenshot(sliding + "arena", "SceneView", 850, 560,
                () => SlidingScene(), configureWindow: FrameArena);
            yield return new Screenshot(sliding + "trail", "InspectorWindow", 540, 740,
                SelectTrail);
            yield return new Screenshot(sliding + "controller", "InspectorWindow", 540, 490,
                () => SelectOnly(SlidingScene().GetComponent<SlidingSphere>()));
            yield return new Screenshot(sliding + "play", "GameView", 850, 560,
                () => SlidingScene(true), play: true, playFrames: 45,
                beforePlayFrame: _ => Object.FindAnyObjectByType<SlidingSphere>().SetInput(new Vector2(1f, 1f)));

            const string physics = "movement/02-physics/";
            yield return new Screenshot(physics + "rigidbody", "InspectorWindow", 540, 790,
                () => SelectOnly(PhysicsScene().GetComponent<Rigidbody>()), configureWindow: ExpandConstraints);
            yield return new Screenshot(physics + "physics-material", "InspectorWindow", 540, 390,
                () => Selection.activeObject = Frictionless());
            yield return new Screenshot(physics + "slope", "SceneView", 850, 560,
                () => PhysicsScene(), configureWindow: FrameArena);
            yield return new Screenshot(physics + "jump", "GameView", 850, 560,
                PrepareJump, play: true, playFrames: 32,
                beforePlayFrame: frame => Object.FindAnyObjectByType<PhysicsSphere>().SetInput(Vector2.zero, frame == 5));

            const string surface = "movement/03-surface-contact/";
            yield return new Screenshot(surface + "ramp", "SceneView", 850, 560,
                RampScene, configureWindow: FrameRamp);
            yield return new Screenshot(surface + "layers", "InspectorWindow", 560, 790,
                () => SelectOnly(SurfaceScene().GetComponent<SurfaceSphere>()));
            yield return new Screenshot(surface + "stairs", "SceneView", 850, 560,
                StairScene, configureWindow: FrameStairs);
            yield return new Screenshot(surface + "contacts", "SceneView", 850, 560,
                ContactScene, configureWindow: FrameContacts);

            const string orbit = "movement/04-orbit-camera/";
            yield return new Screenshot(orbit + "focus", "InspectorWindow", 560, 730,
                () => SelectOnly(OrbitScene().GetComponent<OrbitCamera>()));
            yield return new Screenshot(orbit + "interpolation", "InspectorWindow", 540, 790,
                SelectInterpolation);
            yield return new Screenshot(orbit + "orbit", "GameView", 850, 560,
                () => OrbitScene(), play: true, playFrames: 25,
                beforePlayFrame: _ => Object.FindAnyObjectByType<OrbitCamera>().SetInput(new Vector2(1f, 0f)));
            yield return new Screenshot(orbit + "obstruction", "SceneView", 850, 560,
                () => OrbitScene(true), play: true, configureWindow: FrameObstruction);
            foreach (var screenshot in AdvancedPlan()) yield return screenshot;
            foreach (var screenshot in FinalPlan()) yield return screenshot;
        }

        private static Material ColorMaterial(string name, Color color)
        {
            var material = ScreenshotScene.Material("Universal Render Pipeline/Lit", name);
            material.SetColor("_BaseColor", color);
            EditorUtility.SetDirty(material);
            return material;
        }

        private static GameObject Primitive(PrimitiveType type, string name, Vector3 position, Vector3 scale,
            Color color)
        {
            var item = GameObject.CreatePrimitive(type);
            item.name = name;
            item.transform.position = position;
            item.transform.localScale = scale;
            item.GetComponent<Renderer>().sharedMaterial = ColorMaterial("Movement " + name, color);
            return item;
        }

        private static GameObject Arena(bool large = false)
        {
            RenderSettings.ambientLight = new Color(0.45f, 0.45f, 0.45f);
            ScreenshotScene.Light(new Vector3(45f, -35f, 0f));
            ScreenshotScene.Camera(new Vector3(9f, 9f, -12f), new Vector3(0f, 0.5f, 0f), large ? 9f : 7f);
            if (large)
                return Primitive(PrimitiveType.Cube, "Ground", new Vector3(0f, -0.5f, 0f),
                    new Vector3(20f, 1f, 20f), new Color32(145, 154, 161, 255));
            return Primitive(PrimitiveType.Plane, "Ground", Vector3.zero, Vector3.one,
                new Color32(145, 154, 161, 255));
        }

        private static GameObject Player(Vector3 position)
        {
            var player = Primitive(PrimitiveType.Sphere, "Player", position, Vector3.one,
                new Color32(195, 48, 47, 255));
            player.GetComponent<SphereCollider>().sharedMaterial = Frictionless();
            return player;
        }

        private static PhysicsMaterial Frictionless()
        {
            const string path = ScreenshotScene.Generated + "/Frictionless.physicMaterial";
            var material = AssetDatabase.LoadAssetAtPath<PhysicsMaterial>(path);
            if (!material)
            {
                material = new PhysicsMaterial("Frictionless");
                AssetDatabase.CreateAsset(material, path);
            }
            material.dynamicFriction = 0f;
            material.staticFriction = 0f;
            material.bounciness = 0f;
            material.frictionCombine = PhysicsMaterialCombine.Minimum;
            material.bounceCombine = PhysicsMaterialCombine.Minimum;
            EditorUtility.SetDirty(material);
            return material;
        }

        private static TrailRenderer Trail(GameObject player)
        {
            var trail = player.AddComponent<TrailRenderer>();
            trail.time = 1f;
            trail.widthMultiplier = 0.12f;
            trail.minVertexDistance = 0.1f;
            var material = ScreenshotScene.Material("Universal Render Pipeline/Particles/Unlit", "Movement Trail");
            material.SetColor("_BaseColor", new Color32(195, 48, 47, 255));
            material.SetFloat("_Surface", 1f);
            material.SetFloat("_SrcBlend", (float)UnityEngine.Rendering.BlendMode.SrcAlpha);
            material.SetFloat("_DstBlend", (float)UnityEngine.Rendering.BlendMode.OneMinusSrcAlpha);
            material.SetFloat("_ZWrite", 0f);
            material.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            material.renderQueue = (int)UnityEngine.Rendering.RenderQueue.Transparent;
            EditorUtility.SetDirty(material);
            trail.sharedMaterial = material;
            var gradient = new Gradient();
            gradient.SetKeys(new[] { new GradientColorKey(Color.red, 0f), new GradientColorKey(Color.red, 1f) },
                new[] { new GradientAlphaKey(1f, 0f), new GradientAlphaKey(0f, 1f) });
            trail.colorGradient = gradient;
            return trail;
        }

        private static GameObject SlidingScene(bool moving = false)
        {
            Arena();
            var player = Player(new Vector3(0f, 0.5f, 0f));
            var script = player.AddComponent<SlidingSphere>();
            Trail(player);
            if (moving)
            {
                ScreenshotScene.Set(script, "autoInput", false);
                script.SetInput(new Vector2(1f, 1f));
            }
            return player;
        }

        private static void SelectTrail()
        {
            SelectOnly(SlidingScene().GetComponent<TrailRenderer>());
            InternalEditorUtility.SetIsInspectorExpanded(Selection.activeGameObject.transform, false);
        }

        private static void ExpandConstraints(EditorWindow window)
        {
            const BindingFlags flags = BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic;
            var tracker = (ActiveEditorTracker)window.GetType().GetProperty("tracker", flags).GetValue(window);
            foreach (var editor in tracker.activeEditors)
            {
                if (editor.target is Rigidbody)
                    editor.serializedObject.FindProperty("m_Constraints").isExpanded = true;
            }
            window.Repaint();
        }

        private static GameObject PhysicsScene()
        {
            Arena();
            Primitive(PrimitiveType.Cube, "Wall", new Vector3(0f, 1f, 5f),
                new Vector3(10f, 2f, 0.5f), new Color32(85, 113, 135, 255));
            var ramp = Primitive(PrimitiveType.Cube, "Ramp", new Vector3(2f, 0.5f, 0f),
                new Vector3(4f, 0.25f, 3f), new Color32(213, 171, 84, 255));
            ramp.transform.rotation = Quaternion.Euler(0f, 0f, 25f);
            var player = Player(new Vector3(-2f, 0.5f, 0f));
            var body = player.AddComponent<Rigidbody>();
            body.linearDamping = 0f;
            body.constraints = RigidbodyConstraints.FreezeRotation;
            player.AddComponent<PhysicsSphere>();
            return player;
        }

        private static void PrepareJump()
        {
            var player = PhysicsScene();
            Trail(player);
            ScreenshotScene.Set(player.GetComponent<PhysicsSphere>(), "autoInput", false);
        }

        private static void ConfigureLayers()
        {
            var settings = new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/TagManager.asset")[0]);
            var layers = settings.FindProperty("layers");
            layers.GetArrayElementAtIndex(8).stringValue = "Agent";
            layers.GetArrayElementAtIndex(9).stringValue = "Stairs";
            layers.GetArrayElementAtIndex(10).stringValue = "Detailed";
            settings.ApplyModifiedPropertiesWithoutUndo();
            Physics.IgnoreLayerCollision(8, 10, true);
        }

        private static GameObject SurfaceScene()
        {
            ConfigureLayers();
            Arena(true);
            var ramp = Primitive(PrimitiveType.Cube, "Ramp", new Vector3(0f, 1f, 4f),
                new Vector3(4f, 0.5f, 6f), new Color32(213, 171, 84, 255));
            ramp.transform.rotation = Quaternion.Euler(-25f, 0f, 0f);
            var player = Player(new Vector3(0f, 0.6f, 0f));
            player.layer = 8;
            var body = player.AddComponent<Rigidbody>();
            body.constraints = RigidbodyConstraints.FreezeRotation;
            body.linearDamping = 0f;
            player.AddComponent<SurfaceSphere>();
            return player;
        }

        private static void RampScene()
        {
            SurfaceScene();
            Primitive(PrimitiveType.Cube, "Upper Landing", new Vector3(0f, 2.1f, 8.5f),
                new Vector3(4f, 0.5f, 4f), new Color32(213, 171, 84, 255));
        }

        private static void StairScene()
        {
            SurfaceScene();
            var ramp = GameObject.Find("Ramp");
            ramp.name = "Stairs Ramp";
            ramp.layer = 9;
            ramp.GetComponent<Renderer>().enabled = false;
            for (var i = 0; i < 6; i++)
            {
                var z = 1.5f + i * 0.9f;
                var height = Mathf.Max(0.15f, 1f + (z - 4f) * Mathf.Tan(25f * Mathf.Deg2Rad)
                    + 0.25f / Mathf.Cos(25f * Mathf.Deg2Rad));
                var step = Primitive(PrimitiveType.Cube, "Step " + (i + 1),
                    new Vector3(0f, height * 0.5f, z), new Vector3(4f, height, 0.9f),
                    new Color32(213, 171, 84, 255));
                step.layer = 10;
            }
            Selection.activeGameObject = ramp;
        }

        private static void ContactScene()
        {
            SurfaceScene();
            Object.DestroyImmediate(GameObject.Find("Ramp"));
            foreach (var side in new[] { -1f, 1f })
            {
                var wall = Primitive(PrimitiveType.Cube, side < 0f ? "Left Steep Contact" : "Right Steep Contact",
                    new Vector3(side * 1.1f, 1f, 0f), new Vector3(0.4f, 4f, 5f),
                    new Color32(213, 171, 84, 255));
                wall.transform.rotation = Quaternion.Euler(0f, 0f, -side * 55f);
            }
            GameObject.Find("Player").transform.position = new Vector3(0f, 0.85f, 0f);
        }

        private static GameObject OrbitScene(bool obstructed = false)
        {
            var player = SurfaceScene();
            Object.DestroyImmediate(GameObject.Find("Ramp"));
            player.GetComponent<Rigidbody>().interpolation = RigidbodyInterpolation.Interpolate;
            var camera = Camera.main;
            camera.orthographic = false;
            camera.nearClipPlane = 0.3f;
            var orbit = camera.gameObject.AddComponent<OrbitCamera>();
            ScreenshotScene.Set(orbit, "focus", player.transform);
            Object.DestroyImmediate(player.GetComponent<SurfaceSphere>());
            var movement = player.AddComponent<CameraRelativeSphere>();
            ScreenshotScene.Set(movement, "inputSpace", camera.transform);
            Primitive(PrimitiveType.Cube, "Left Landmark", new Vector3(-3f, 1f, 3f),
                new Vector3(1f, 2f, 1f), new Color32(213, 171, 84, 255));
            Primitive(PrimitiveType.Cube, "Right Landmark", new Vector3(3f, 0.5f, 3f),
                new Vector3(1f, 1f, 1f), new Color32(85, 113, 135, 255));
            if (obstructed)
                Primitive(PrimitiveType.Cube, "Camera Wall", new Vector3(0f, 1f, -2f),
                    new Vector3(5f, 3f, 0.3f), new Color32(85, 113, 135, 255));
            Selection.activeGameObject = camera.gameObject;
            return camera.gameObject;
        }

        private static void SelectInterpolation()
        {
            OrbitScene();
            SelectOnly(GameObject.Find("Player").GetComponent<Rigidbody>());
        }

        private static void SelectOnly(Component component)
        {
            foreach (var other in component.GetComponents<Component>())
                InternalEditorUtility.SetIsInspectorExpanded(other, other == component || other is Transform);
            Selection.activeGameObject = component.gameObject;
        }

        private static void FrameArena(EditorWindow window) => Frame(window, new Vector3(0f, 0.5f, 0f),
            Quaternion.Euler(40f, -30f, 0f), 9f);

        private static void FrameRamp(EditorWindow window) => Frame(window, new Vector3(0f, 0.8f, 3f),
            Quaternion.Euler(30f, -40f, 0f), 8f);

        private static void FrameContacts(EditorWindow window) => Frame(window, new Vector3(0f, 0.7f, 0f),
            Quaternion.Euler(20f, 0f, 0f), 5f);

        private static void FrameStairs(EditorWindow window) => Frame(window, new Vector3(0f, 0.8f, 3f),
            Quaternion.Euler(30f, -40f, 0f), 8f, true);

        private static void FrameObstruction(EditorWindow window) => Frame(window, new Vector3(0f, 0.8f, -1f),
            Quaternion.Euler(20f, 90f, 0f), 5f, true);

        private static void Frame(EditorWindow window, Vector3 pivot, Quaternion rotation, float size,
            bool gizmos = false)
        {
            var view = (SceneView)window;
            view.drawGizmos = gizmos;
            view.showGrid = false;
            view.LookAt(pivot, rotation, size, true, true);
        }
    }
}
