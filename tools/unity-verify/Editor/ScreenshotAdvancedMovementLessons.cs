using System;
using System.Collections.Generic;
using System.Reflection;
using CSharpLearn.Movement;
using UnityEditor;
using UnityEditorInternal;
using UnityEngine;
using AnimatorController = UnityEditor.Animations.AnimatorController;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static partial class ScreenshotMovementLessons
    {
        private static IEnumerable<Screenshot> AdvancedPlan()
        {
            const string custom = "movement/05-custom-gravity/";
            yield return new Screenshot(custom + "up-axis", "InspectorWindow", 560, 1000,
                () => SelectOnly(UniformGravityScene().GetComponent<GravitySphere>()));
            yield return new Screenshot(custom + "planet", "SceneView", 850, 560,
                () => PlanetScene(), configureWindow: FramePlanet);
            yield return new Screenshot(custom + "camera", "GameView", 850, 560,
                () => PlanetScene(), play: true, playFrames: 35,
                beforePlayFrame: _ => Object.FindAnyObjectByType<GravitySphere>().SetInput(new Vector2(0.4f, 0.6f)));

            const string complex = "movement/06-complex-gravity/";
            yield return new Screenshot(complex + "plane", "InspectorWindow", 560, 520,
                () => SelectOnly(PlaneSourceScene()));
            yield return new Screenshot(complex + "sphere", "SceneView", 850, 560,
                SphereSourceScene, configureWindow: FrameSphereSource);
            yield return new Screenshot(complex + "box", "SceneView", 850, 560,
                BoxSourceScene, configureWindow: FrameBoxSource);
            yield return new Screenshot(complex + "sources", "SceneView", 850, 560,
                MultipleSourcesScene, configureWindow: FrameSources);

            const string moving = "movement/07-moving-the-ground/";
            yield return new Screenshot(moving + "kinematic", "InspectorWindow", 560, 790,
                () => SelectOnly(PlatformScene().GetComponent<Rigidbody>()));
            yield return new Screenshot(moving + "animation", "InspectorWindow", 560, 620,
                () => SelectOnly(PlatformScene().GetComponent<Animator>()));
            yield return new Screenshot(moving + "connection", "SceneView", 850, 560,
                () => PlatformScene(horizontal: true), play: true, playFrames: 55,
                configureWindow: FramePlatform,
                beforePlayFrame: _ => Object.FindAnyObjectByType<PlatformSphere>().SetInput(Vector2.zero));
            yield return new Screenshot(moving + "rotation", "SceneView", 850, 560,
                () => PlatformScene(rotating: true), play: true, playFrames: 55,
                configureWindow: FramePlatform,
                beforePlayFrame: _ => Object.FindAnyObjectByType<PlatformSphere>().SetInput(Vector2.zero));

            const string climbing = "movement/08-climbing/";
            yield return new Screenshot(climbing + "mask", "InspectorWindow", 600, 1120,
                () => SelectOnly(ClimbingScene().GetComponent<ClimbingSphere>()));
            yield return new Screenshot(climbing + "climbing", "GameView", 850, 560,
                () => ClimbingScene(), play: true, playFrames: 60,
                beforePlayFrame: _ => ClimbInput(Vector2.up));
            yield return new Screenshot(climbing + "overhang", "SceneView", 850, 560,
                OverhangScene, play: true, playFrames: 15, configureWindow: FrameClimbing,
                beforePlayFrame: _ => ClimbInput(Vector2.zero));
            yield return new Screenshot(climbing + "unclimbable", "SceneView", 850, 560,
                () => ClimbingScene(unclimbable: true), play: true, playFrames: 25,
                configureWindow: FrameClimbing, beforePlayFrame: _ => ClimbInput(Vector2.up));
        }

        private static void SetMovement(Component component, string name, object value)
        {
            for (Type type = component.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(component, value);
                EditorUtility.SetDirty(component);
                return;
            }
            throw new MissingFieldException(component.GetType().FullName, name);
        }

        private static T GravityPlayer<T>(Vector3 position) where T : GravitySphere
        {
            ConfigureLayers();
            var player = Player(position);
            player.layer = 8;
            var body = player.AddComponent<Rigidbody>();
            body.constraints = RigidbodyConstraints.FreezeRotation;
            body.linearDamping = 0f;
            body.interpolation = RigidbodyInterpolation.Interpolate;
            return player.AddComponent<T>();
        }

        private static void GravityLighting()
        {
            RenderSettings.ambientLight = new Color(0.5f, 0.5f, 0.5f);
            ScreenshotScene.Light(new Vector3(45f, -35f, 0f));
        }

        private static GameObject UniformGravityScene()
        {
            Arena();
            var player = GravityPlayer<GravitySphere>(new Vector3(0f, 0.5f, 0f));
            SetMovement(player, "sphericalGravity", false);
            return player.gameObject;
        }

        private static GameObject PlanetScene()
        {
            GravityLighting();
            Primitive(PrimitiveType.Sphere, "Planet — Radius 5", Vector3.zero,
                Vector3.one * 10f, new Color32(115, 150, 114, 255));
            var player = GravityPlayer<GravitySphere>(new Vector3(0f, 5.5f, 0f));
            var camera = ScreenshotScene.Camera(new Vector3(0f, 9f, -7f), player.transform.position, 6f);
            camera.orthographic = false;
            camera.nearClipPlane = 0.3f;
            var orbit = camera.gameObject.AddComponent<GravityOrbitCamera>();
            SetMovement(orbit, "focus", player.transform);
            SetMovement(player, "inputSpace", camera.transform);
            Primitive(PrimitiveType.Cube, "Yellow Landmark", new Vector3(-2f, 4.6f, 0f),
                new Vector3(0.7f, 1f, 0.7f), new Color32(213, 171, 84, 255));
            Primitive(PrimitiveType.Cube, "Blue Landmark", new Vector3(2f, 4.6f, 0f),
                new Vector3(0.7f, 1f, 0.7f), new Color32(85, 113, 170, 255));
            Selection.activeGameObject = player.gameObject;
            return player.gameObject;
        }

        private static GravityPlane PlaneSourceScene()
        {
            Arena();
            var source = new GameObject("Gravity Plane").AddComponent<GravityPlane>();
            SetMovement(source, "range", 4f);
            GravityPlayer<ComplexGravitySphere>(new Vector3(0f, 0.5f, 0f));
            return source;
        }

        private static GravitySphereSource SphereSource(Vector3 position)
        {
            var planet = Primitive(PrimitiveType.Sphere, "Sphere Gravity — Radius 5", position,
                Vector3.one * 10f, new Color32(115, 150, 114, 255));
            var source = planet.AddComponent<GravitySphereSource>();
            SetMovement(source, "outerRadius", 8f);
            SetMovement(source, "outerFalloffRadius", 12f);
            source.SendMessage("OnValidate", SendMessageOptions.DontRequireReceiver);
            return source;
        }

        private static GravityBox BoxSource(Vector3 position)
        {
            var box = Primitive(PrimitiveType.Cube, "Box Gravity", position, new Vector3(6f, 4f, 6f),
                new Color32(85, 113, 170, 255));
            var source = box.AddComponent<GravityBox>();
            SetMovement(source, "boundaryDistance", new Vector3(3f, 2f, 3f));
            SetMovement(source, "outerDistance", 1f);
            SetMovement(source, "outerFalloffDistance", 3f);
            source.SendMessage("OnValidate", SendMessageOptions.DontRequireReceiver);
            return source;
        }

        private static void SphereSourceScene()
        {
            GravityLighting();
            ScreenshotScene.Camera(new Vector3(14f, 12f, -16f), Vector3.zero, 14f);
            var source = SphereSource(Vector3.zero);
            GravityPlayer<ComplexGravitySphere>(new Vector3(0f, 5.5f, 0f));
            Selection.activeGameObject = source.gameObject;
        }

        private static void BoxSourceScene()
        {
            GravityLighting();
            ScreenshotScene.Camera(new Vector3(10f, 8f, -12f), Vector3.zero, 9f);
            var source = BoxSource(Vector3.zero);
            GravityPlayer<ComplexGravitySphere>(new Vector3(0f, 2.5f, 0f));
            Selection.activeGameObject = source.gameObject;
        }

        private static void MultipleSourcesScene()
        {
            GravityLighting();
            ScreenshotScene.Camera(new Vector3(20f, 17f, -27f), Vector3.zero, 19f);
            SphereSource(new Vector3(-9f, 0f, 0f));
            BoxSource(new Vector3(7f, 0f, 0f));
            var plane = Primitive(PrimitiveType.Cube, "Plane Gravity Surface", new Vector3(0f, -7.5f, 0f),
                new Vector3(10f, 1f, 8f), new Color32(213, 171, 84, 255));
            var sourceObject = new GameObject("Gravity Plane");
            sourceObject.transform.position = new Vector3(0f, -7f, 0f);
            var source = sourceObject.AddComponent<GravityPlane>();
            SetMovement(source, "range", 4f);
            GravityPlayer<ComplexGravitySphere>(new Vector3(-9f, 5.5f, 0f));
            Selection.activeObject = null;
        }

        private static GameObject PlatformScene(bool horizontal = false, bool rotating = false)
        {
            GravityLighting();
            new GameObject("Default Gravity").AddComponent<GravitySource>();
            ScreenshotScene.Camera(new Vector3(9f, 7f, -12f), new Vector3(0f, 1f, 0f), 6f);
            var platform = Primitive(PrimitiveType.Cube, rotating ? "Rotating Platform" : horizontal ? "Sideways Platform" : "Up Down",
                Vector3.zero, new Vector3(6f, 0.5f, 6f), new Color32(213, 171, 84, 255));
            var body = platform.AddComponent<Rigidbody>();
            body.isKinematic = true;
            body.useGravity = false;
            body.interpolation = RigidbodyInterpolation.Interpolate;
            var animator = platform.AddComponent<Animator>();
            animator.updateMode = AnimatorUpdateMode.Fixed;
            animator.animatePhysics = true;
            animator.runtimeAnimatorController = PlatformAnimation(horizontal, rotating);
            var player = GravityPlayer<PlatformSphere>(new Vector3(rotating ? 1.8f : 0f, 0.75f, 0f));
            var marker = Primitive(PrimitiveType.Cube, "Platform Direction Marker", new Vector3(2.5f, 0.28f, 0f),
                new Vector3(0.35f, 0.08f, 1.8f), new Color32(85, 113, 170, 255));
            marker.transform.SetParent(platform.transform, true);
            Object.DestroyImmediate(marker.GetComponent<Collider>());
            Selection.activeGameObject = platform;
            return platform;
        }

        private static RuntimeAnimatorController PlatformAnimation(bool horizontal, bool rotating)
        {
            string name = rotating ? "Rotation" : horizontal ? "Sideways" : "Up Down";
            string clipPath = ScreenshotScene.Generated + "/Movement " + name + ".anim";
            var clip = AssetDatabase.LoadAssetAtPath<AnimationClip>(clipPath);
            if (!clip)
            {
                clip = new AnimationClip { name = name + " Animation", frameRate = 60f };
                AssetDatabase.CreateAsset(clip, clipPath);
            }
            var curve = rotating
                ? AnimationCurve.Linear(0f, 0f, 4f, 360f)
                : new AnimationCurve(new Keyframe(0f, 0f), new Keyframe(2f, 3f), new Keyframe(4f, 0f));
            clip.SetCurve("", typeof(Transform), rotating ? "localEulerAnglesRaw.y" : horizontal ? "m_LocalPosition.x" : "m_LocalPosition.y", curve);
            var settings = AnimationUtility.GetAnimationClipSettings(clip);
            settings.loopTime = true;
            AnimationUtility.SetAnimationClipSettings(clip, settings);
            EditorUtility.SetDirty(clip);
            string controllerPath = ScreenshotScene.Generated + "/Movement " + name + ".controller";
            var controller = AssetDatabase.LoadAssetAtPath<AnimatorController>(controllerPath)
                ?? AnimatorController.CreateAnimatorControllerAtPath(controllerPath);
            var machine = controller.layers[0].stateMachine;
            var state = machine.states.Length == 0 ? machine.AddState(name) : machine.states[0].state;
            state.motion = clip;
            machine.defaultState = state;
            EditorUtility.SetDirty(controller);
            AssetDatabase.SaveAssets();
            return controller;
        }

        private static GameObject ClimbingScene(bool unclimbable = false)
        {
            ConfigureLayers();
            var settings = new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/TagManager.asset")[0]);
            settings.FindProperty("layers").GetArrayElementAtIndex(11).stringValue = "Unclimbable";
            settings.ApplyModifiedPropertiesWithoutUndo();
            Arena(true);
            new GameObject("Default Gravity").AddComponent<GravitySource>();
            var camera = Camera.main;
            camera.transform.SetPositionAndRotation(new Vector3(7f, 5f, -10f),
                Quaternion.LookRotation(new Vector3(0f, 2f, 1f) - new Vector3(7f, 5f, -10f)));
            camera.orthographicSize = 4.5f;
            var wall = Primitive(PrimitiveType.Cube, unclimbable ? "Unclimbable Wall" : "Climbable Wall",
                new Vector3(0f, 2.5f, 1f), new Vector3(6f, 5f, 0.5f),
                unclimbable ? new Color32(225, 133, 61, 255) : new Color32(85, 113, 135, 255));
            wall.layer = unclimbable ? 11 : 0;
            var player = GravityPlayer<ClimbingSphere>(new Vector3(0f, 0.5f, 0.24f));
            var normal = ColorMaterial("Walking Player", new Color32(55, 59, 67, 255));
            var climbing = ColorMaterial("Climbing Player", new Color32(195, 48, 47, 255));
            player.GetComponent<Renderer>().sharedMaterial = normal;
            SetMovement(player, "normalMaterial", normal);
            SetMovement(player, "climbingMaterial", climbing);
            SetMovement(player, "climbMask", (LayerMask)~(1 << 11));
            Selection.activeGameObject = player.gameObject;
            return player.gameObject;
        }

        private static void OverhangScene()
        {
            var player = ClimbingScene();
            var wall = GameObject.Find("Climbable Wall");
            wall.name = "Climbable Overhang — 115 Degrees";
            wall.transform.rotation = Quaternion.Euler(-25f, 0f, 0f);
            var normal = -wall.transform.forward;
            player.transform.position = wall.transform.position + normal * 0.749f;
            Selection.activeGameObject = wall;
        }

        private static void ClimbInput(Vector2 movement)
        {
            var sphere = Object.FindAnyObjectByType<ClimbingSphere>();
            sphere.SetInput(movement);
            sphere.SetClimbInput(true);
        }

        private static void FramePlanet(EditorWindow window) => Frame(window, Vector3.zero,
            Quaternion.Euler(20f, -25f, 0f), 7f);
        private static void FrameSphereSource(EditorWindow window) => Frame(window, Vector3.zero,
            Quaternion.Euler(20f, -25f, 0f), 13f, true);
        private static void FrameBoxSource(EditorWindow window) => Frame(window, Vector3.zero,
            Quaternion.Euler(25f, -35f, 0f), 8f, true);
        private static void FrameSources(EditorWindow window) => Frame(window, new Vector3(0f, -1f, 0f),
            Quaternion.Euler(20f, -20f, 0f), 19f, true);
        private static void FramePlatform(EditorWindow window) => Frame(window, new Vector3(1f, 0.6f, 0f),
            Quaternion.Euler(35f, -35f, 0f), 5f);
        private static void FrameClimbing(EditorWindow window) => Frame(window, new Vector3(0f, 2.2f, 1f),
            Quaternion.Euler(20f, -30f, 0f), 4.8f);
    }
}
