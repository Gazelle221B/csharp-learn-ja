using System;
using System.Collections.Generic;
using System.Reflection;
using CSharpLearn.Movement;
using UnityEditor;
using UnityEditor.Events;
using UnityEditorInternal;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static partial class ScreenshotMovementLessons
    {
        const string RollingTexture = "Assets/Movement/11-rolling/Textures/rolling-ball.png";

        private static IEnumerable<Screenshot> FinalPlan()
        {
            const string swimming = "movement/09-swimming/";
            yield return new Screenshot(swimming + "water-volume", "InspectorWindow", 550, 480,
                () => SelectOnly(PoolScene().GetComponent<BoxCollider>()));
            yield return new Screenshot(swimming + "swimming", "GameView", 850, 560,
                PrepareSwimming, play: true, playFrames: 26, beforePlayFrame: _ => SwimForScreenshot());
            yield return new Screenshot(swimming + "floating", "GameView", 850, 560,
                PrepareFloating, play: true, playFrames: 50);

            const string reactive = "movement/10-reactive-environment/";
            yield return new Screenshot(reactive + "acceleration-zone", "InspectorWindow", 550, 590,
                SelectJumpPad);
            yield return new Screenshot(reactive + "detection-zone", "InspectorWindow", 610, 540,
                () => SelectOnly(DetectionZoneScene(Vector3.zero)));
            yield return new Screenshot(reactive + "automatic-motion", "GameView", 850, 560,
                PrepareAutomaticPlatform, play: true, playFrames: 68,
                beforePlayFrame: _ => Object.FindAnyObjectByType<ReactiveSphere>().SetInput(Vector2.zero));

            const string rolling = "movement/11-rolling/";
            yield return new Screenshot(rolling + "ball-hierarchy", "SceneHierarchyWindow", 440, 285,
                () => Selection.activeGameObject = RollingPlayer(Vector3.up * 0.5f).gameObject,
                configureWindow: ExpandRollingPlayer, cropHeight: 96);
            yield return new Screenshot(rolling + "rolling", "GameView", 850, 560,
                PrepareRollingTrack, play: true, playFrames: 46,
                beforePlayFrame: _ => Object.FindAnyObjectByType<RollingSphere>().SetInput(Vector2.right));
            yield return new Screenshot(rolling + "moving-platform", "GameView", 850, 560,
                PrepareRollingPlatform, play: true, playFrames: 59,
                beforePlayFrame: _ => Object.FindAnyObjectByType<RollingSphere>().SetInput(Vector2.zero));
        }

        private static void FinalMovementLighting()
        {
            GravityLighting();
            new GameObject("Default Gravity").AddComponent<GravitySource>();
        }

        private static Material TransparentMovementMaterial(string name, Color color)
        {
            var material = ColorMaterial(name, color);
            material.SetFloat("_Surface", 1f);
            material.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            material.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
            material.SetFloat("_ZWrite", 0f);
            material.SetOverrideTag("RenderType", "Transparent");
            material.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            material.renderQueue = (int)RenderQueue.Transparent;
            EditorUtility.SetDirty(material);
            return material;
        }

        private static GameObject PoolScene()
        {
            FinalMovementLighting();
            ScreenshotScene.Camera(new Vector3(5.3f, 5.2f, -8f), new Vector3(0f, 0.1f, 0f), 3.6f);
            var enclosure = new Color32(174, 201, 191, 255);
            Primitive(PrimitiveType.Cube, "Pool Bed", new Vector3(0f, -1.75f, 0f),
                new Vector3(7.7f, 0.3f, 5.2f), enclosure);
            Primitive(PrimitiveType.Cube, "Far Pool Wall", new Vector3(0f, -0.325f, 2.7f),
                new Vector3(7.7f, 2.55f, 0.4f), enclosure);
            Primitive(PrimitiveType.Cube, "Left Pool Wall", new Vector3(-3.7f, -0.325f, 0f),
                new Vector3(0.4f, 2.55f, 5f), enclosure);
            var surface = Primitive(PrimitiveType.Plane, "Water Surface", new Vector3(0f, 0.8f, 0f),
                new Vector3(0.7f, 1f, 0.5f), Color.white);
            Object.DestroyImmediate(surface.GetComponent<Collider>());
            var surfaceRenderer = surface.GetComponent<MeshRenderer>();
            surfaceRenderer.sharedMaterial = TransparentMovementMaterial("Pool Water", new Color32(32, 159, 224, 90));
            surfaceRenderer.shadowCastingMode = ShadowCastingMode.Off;

            var water = new GameObject("Water Volume") { layer = 4 };
            water.transform.position = new Vector3(0f, -0.4f, 0f);
            var volume = water.AddComponent<BoxCollider>();
            volume.size = new Vector3(7f, 2.4f, 5f);
            volume.isTrigger = true;
            return water;
        }

        private static void PrepareSwimming()
        {
            PoolScene();
            var swimmer = GravityPlayer<SwimmingSphere>(new Vector3(-0.8f, -0.52f, -0.5f));
            SetMovement(swimmer, "waterMask", (LayerMask)(1 << 4));
            SetMovement(swimmer, "swimmingMaterial", ColorMaterial("Swimming Player", new Color32(170, 69, 222, 255)));
            SetMovement(swimmer, "normalMaterial", ColorMaterial("Walking Player", new Color32(55, 59, 67, 255)));
        }

        private static void SwimForScreenshot()
        {
            var swimmer = Object.FindAnyObjectByType<SwimmingSphere>();
            swimmer.SetInput(new Vector2(0.6f, 0.05f));
            swimmer.SetSwimInput(1f);
        }

        private static void PrepareFloating()
        {
            PoolScene();
            var single = Primitive(PrimitiveType.Cube, "Single Float Point", new Vector3(-1.45f, 0.59f, 0f),
                Vector3.one * 0.95f, new Color32(232, 133, 69, 255));
            single.transform.rotation = Quaternion.Euler(0f, 14f, 23f);
            single.AddComponent<Rigidbody>();
            var floating = single.AddComponent<FloatingBody>();
            SetMovement(floating, "waterMask", (LayerMask)(1 << 4));
            SetMovement(floating, "buoyancy", 2f);

            var raft = Primitive(PrimitiveType.Cube, "Four Float Points", new Vector3(1.2f, 0.62f, 0.15f),
                new Vector3(1.5f, 0.55f, 1.15f), new Color32(245, 204, 103, 255));
            raft.transform.rotation = Quaternion.Euler(0f, -16f, 0f);
            raft.AddComponent<Rigidbody>();
            var stable = raft.AddComponent<StableFloatingBody>();
            SetMovement(stable, "waterMask", (LayerMask)(1 << 4));
            SetMovement(stable, "buoyancy", 2f);
            SetMovement(stable, "safeFloating", true);
            SetMovement(stable, "buoyancyOffsets", new[]
            {
                new Vector3(-0.4f, 0f, -0.4f), new Vector3(0.4f, 0f, -0.4f),
                new Vector3(-0.4f, 0f, 0.4f), new Vector3(0.4f, 0f, 0.4f),
            });
        }

        private static void SelectJumpPad()
        {
            var pad = Primitive(PrimitiveType.Cube, "Jump Pad", new Vector3(0f, 0.2f, 0f),
                new Vector3(2f, 0.4f, 2f), new Color32(240, 195, 78, 255));
            var collider = pad.GetComponent<BoxCollider>();
            collider.isTrigger = true;
            var zone = pad.AddComponent<AccelerationZone>();
            SetMovement(zone, "acceleration", 0f);
            SelectOnly(zone);
            InternalEditorUtility.SetIsInspectorExpanded(collider, true);
        }

        private static DetectionZone DetectionZoneScene(Vector3 position)
        {
            var tile = Primitive(PrimitiveType.Cube, "Detection Zone", position,
                new Vector3(2.1f, 0.7f, 2.1f), new Color32(189, 64, 73, 255));
            tile.GetComponent<BoxCollider>().isTrigger = true;
            var inactive = TransparentMovementMaterial("Detection Zone Off", new Color32(210, 57, 69, 134));
            var active = TransparentMovementMaterial("Detection Zone On", new Color32(26, 182, 105, 134));
            var mesh = tile.GetComponent<MeshRenderer>();
            mesh.sharedMaterial = inactive;
            mesh.shadowCastingMode = ShadowCastingMode.Off;
            var selector = tile.AddComponent<MaterialSelector>();
            SetMovement(selector, "meshRenderer", mesh);
            SetMovement(selector, "materials", new[] { inactive, active });

            var zone = tile.AddComponent<DetectionZone>();
            var enter = new UnityEvent();
            var exit = new UnityEvent();
            UnityEventTools.AddIntPersistentListener(enter, selector.Select, 1);
            UnityEventTools.AddIntPersistentListener(exit, selector.Select, 0);
            SetMovement(zone, "onFirstEnter", enter);
            SetMovement(zone, "onLastExit", exit);
            return zone;
        }

        private static void PrepareAutomaticPlatform()
        {
            FinalMovementLighting();
            ScreenshotScene.Camera(new Vector3(4f, 5.8f, -9f), new Vector3(0f, 0.25f, 0f), 3.8f);
            var pierColor = new Color32(108, 136, 151, 255);
            Primitive(PrimitiveType.Cube, "Start Pier", new Vector3(-4.1f, -0.42f, 0f),
                new Vector3(1.4f, 1f, 3.4f), pierColor);
            Primitive(PrimitiveType.Cube, "End Pier", new Vector3(4.1f, -0.42f, 0f),
                new Vector3(1.4f, 1f, 3.4f), pierColor);

            var from = new Vector3(-2.45f, 0f, 0f);
            var platform = Primitive(PrimitiveType.Cube, "Automatic Platform", from,
                new Vector3(1.8f, 0.45f, 2.4f), new Color32(246, 194, 71, 255));
            var body = platform.AddComponent<Rigidbody>();
            body.isKinematic = true;
            body.interpolation = RigidbodyInterpolation.Interpolate;
            var interpolator = platform.AddComponent<PositionInterpolator>();
            SetMovement(interpolator, "body", body);
            SetMovement(interpolator, "from", from);
            SetMovement(interpolator, "to", new Vector3(2.45f, 0f, 0f));

            var slider = platform.AddComponent<AutomaticSlider>();
            slider.enabled = false;
            SetMovement(slider, "duration", 2.4f);
            SetMovement(slider, "smoothstep", true);
            var changed = new UnityEvent<float>();
            UnityEventTools.AddPersistentListener(changed, interpolator.Interpolate);
            SetMovement(slider, "onValueChanged", changed);

            var zone = DetectionZoneScene(from + Vector3.up * 0.2f);
            var enter = new UnityEvent();
            var enable = (UnityAction<bool>)Delegate.CreateDelegate(typeof(UnityAction<bool>), slider, "set_enabled");
            UnityEventTools.AddBoolPersistentListener(enter, enable, true);
            SetMovement(zone, "onFirstEnter", enter);
            GravityPlayer<ReactiveSphere>(from + Vector3.up * 0.73f);
        }

        private static RollingSphere RollingPlayer(Vector3 position)
        {
            var roller = GravityPlayer<RollingSphere>(position);
            Object.DestroyImmediate(roller.GetComponent<MeshRenderer>());
            Object.DestroyImmediate(roller.GetComponent<MeshFilter>());
            var ball = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            ball.name = "Ball";
            ball.transform.SetParent(roller.transform, false);
            ball.transform.localRotation = Quaternion.Euler(0f, 0f, 270f);
            Object.DestroyImmediate(ball.GetComponent<Collider>());

            var texture = AssetDatabase.LoadAssetAtPath<Texture2D>(RollingTexture);
            if (!texture) throw new InvalidOperationException($"Rolling texture is missing: {RollingTexture}");
            var normal = ColorMaterial("Patterned Ball", Color.white);
            normal.SetTexture("_BaseMap", texture);
            EditorUtility.SetDirty(normal);
            ball.GetComponent<MeshRenderer>().sharedMaterial = normal;
            SetMovement(roller, "ball", ball.transform);
            SetMovement(roller, "normalMaterial", normal);
            return roller;
        }

        private static void ExpandRollingPlayer(EditorWindow window)
        {
            var expand = window.GetType().GetMethod("SetExpandedRecursive",
                BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic, null,
                new[] { typeof(EntityId), typeof(bool) }, null)
                ?? throw new MissingMethodException(window.GetType().Name, "SetExpandedRecursive");
            expand.Invoke(window, new object[] { Selection.activeGameObject.GetEntityId(), true });
        }

        private static void PrepareRollingTrack()
        {
            FinalMovementLighting();
            ScreenshotScene.Camera(new Vector3(4.3f, 5.6f, -7.2f), new Vector3(0f, 0.25f, 0f), 3f);
            Primitive(PrimitiveType.Cube, "Track", new Vector3(0f, -0.24f, 0f),
                new Vector3(8f, 0.48f, 2.65f), new Color32(124, 151, 160, 255));
            for (int i = -3; i <= 3; i++)
            {
                var tick = Primitive(PrimitiveType.Cube, "Distance Marker " + i, new Vector3(i, 0.008f, -0.9f),
                    new Vector3(0.055f, 0.016f, 0.45f), new Color32(235, 229, 192, 255));
                Object.DestroyImmediate(tick.GetComponent<Collider>());
            }
            RollingPlayer(new Vector3(-2.75f, 0.51f, 0f));
        }

        private static void PrepareRollingPlatform()
        {
            FinalMovementLighting();
            ScreenshotScene.Camera(new Vector3(4.8f, 5.6f, -7.3f), new Vector3(0f, 0.3f, 0f), 3.5f);
            var deck = Primitive(PrimitiveType.Cube, "Rotating Deck", Vector3.zero,
                new Vector3(5.3f, 0.42f, 3.7f), new Color32(208, 155, 81, 255));
            var body = deck.AddComponent<Rigidbody>();
            body.isKinematic = true;
            body.interpolation = RigidbodyInterpolation.Interpolate;
            var animator = deck.AddComponent<Animator>();
            animator.updateMode = AnimatorUpdateMode.Fixed;
            animator.animatePhysics = true;
            animator.runtimeAnimatorController = PlatformAnimation(false, true);
            var stripe = Primitive(PrimitiveType.Cube, "Deck Direction Marker", new Vector3(0.2f, 0.22f, 0f),
                new Vector3(4.4f, 0.025f, 0.21f), new Color32(72, 104, 153, 255));
            stripe.transform.SetParent(deck.transform, true);
            Object.DestroyImmediate(stripe.GetComponent<Collider>());
            Primitive(PrimitiveType.Cube, "Fixed Landmark", new Vector3(-2.75f, -0.35f, -1.8f),
                new Vector3(0.35f, 0.7f, 0.35f), new Color32(164, 189, 192, 255));
            RollingPlayer(new Vector3(1.3f, 0.72f, 0f));
        }
    }
}
