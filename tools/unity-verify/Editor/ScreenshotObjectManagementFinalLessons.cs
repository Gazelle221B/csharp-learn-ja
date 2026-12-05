using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using UnityEditor;
using UnityEditorInternal;
using UnityEngine;
using UnityEngine.UI;
using L09 = CSharpLearn.ObjectManagement.Lesson09;
using L10 = CSharpLearn.ObjectManagement.Lesson10;
using L11 = CSharpLearn.ObjectManagement.Lesson11;
using L12 = CSharpLearn.ObjectManagement.Lesson12;
using Object = UnityEngine.Object;
using Random = UnityEngine.Random;

namespace UnityVerify
{
    internal static class ScreenshotObjectManagementFinalLessons
    {
        private const string Prefix = "object-management/";

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return new Screenshot(Prefix + "09-shape-behavior/behavior-inspector", "InspectorWindow", 570, 410, PrepareBehaviorInspector);
            yield return new Screenshot(Prefix + "09-shape-behavior/combined-behaviors", "GameView", 850, 560,
                PrepareGameView, play: true, beforePlayFrame: CombinedBehaviorFrame);
            yield return new Screenshot(Prefix + "09-shape-behavior/oscillation-phases", "GameView", 850, 560,
                PrepareGameView, play: true, beforePlayFrame: OscillationFrame);
            yield return new Screenshot(Prefix + "10-satellites/satellite-config", "InspectorWindow", 570, 460, PrepareSatelliteInspector);
            yield return new Screenshot(Prefix + "10-satellites/orbiting-shapes", "GameView", 850, 560,
                PrepareGameView, play: true, beforePlayFrame: SatelliteFrame);
            yield return new Screenshot(Prefix + "10-satellites/restored-orbits", "GameView", 850, 560,
                PrepareGameView, play: true, beforePlayFrame: RestoredSatelliteFrame);
            yield return new Screenshot(Prefix + "11-lifecycle/lifecycle-config", "InspectorWindow", 570, 410, PrepareLifecycleInspector);
            yield return new Screenshot(Prefix + "11-lifecycle/growing-shapes", "GameView", 850, 560,
                PrepareGameView, play: true, beforePlayFrame: GrowingFrame);
            yield return new Screenshot(Prefix + "11-lifecycle/dying-shapes", "GameView", 850, 560,
                PrepareGameView, play: true, beforePlayFrame: DyingFrame);
            yield return new Screenshot(Prefix + "12-more-complex-levels/automatic-spawn", "InspectorWindow", 570, 280, PrepareAutomaticInspector);
            yield return new Screenshot(Prefix + "12-more-complex-levels/kill-zone", "InspectorWindow", 570, 430, PrepareKillZoneInspector);
            yield return new Screenshot(Prefix + "12-more-complex-levels/life-zone", "GameView", 850, 560,
                PrepareLifeZone, play: true, playFrames: 14, beforePlayFrame: LifeZoneFrame);
        }

        private static Material ShapeMaterial()
        {
            var material = ScreenshotScene.Material("CSharpLearn/URP Instanced Shape", "OM Final White");
            material.SetColor("_ShapeColor", Color.white);
            material.enableInstancing = true;
            return material;
        }

        private static TFactory Factory<TFactory, TShape>(string lesson)
            where TFactory : ScriptableObject where TShape : Component
        {
            var path = ScreenshotScene.Generated + "/OMFinal" + lesson + "Factory.asset";
            var factory = AssetDatabase.LoadAssetAtPath<TFactory>(path);
            if (!factory)
            {
                factory = ScriptableObject.CreateInstance<TFactory>();
                AssetDatabase.CreateAsset(factory, path);
            }
            var material = ShapeMaterial();
            var prefabs = new TShape[3];
            var primitives = new[] { PrimitiveType.Cube, PrimitiveType.Sphere, PrimitiveType.Capsule };
            for (int i = 0; i < primitives.Length; i++)
            {
                var item = GameObject.CreatePrimitive(primitives[i]);
                item.name = primitives[i].ToString();
                var renderer = item.GetComponent<MeshRenderer>();
                renderer.sharedMaterial = material;
                var shape = item.AddComponent<TShape>();
                Set(shape, "meshRenderers", new[] { renderer });
                var prefab = PrefabUtility.SaveAsPrefabAsset(item,
                    ScreenshotScene.Generated + "/OMFinal" + lesson + primitives[i] + ".prefab");
                prefabs[i] = prefab.GetComponent<TShape>();
                Object.DestroyImmediate(item);
            }
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", new[] { material });
            Set(factory, "recycle", true);
            EditorUtility.SetDirty(factory);
            AssetDatabase.SaveAssets();
            return factory;
        }

        private static void PrepareGameView()
        {
            RenderSettings.ambientLight = new Color(0.5f, 0.5f, 0.5f);
            ScreenshotScene.Light(new Vector3(38f, -32f, 0f));
            var camera = ScreenshotScene.Camera(new Vector3(0f, 4.5f, -17f), Vector3.zero, 5.3f);
            camera.backgroundColor = new Color32(23, 30, 41, 255);
            var ground = GameObject.CreatePrimitive(PrimitiveType.Cube);
            ground.name = "Ground";
            ground.transform.position = new Vector3(0f, -2.5f, 1f);
            ground.transform.localScale = new Vector3(25f, 0.2f, 14f);
            var material = ScreenshotScene.Material("Universal Render Pipeline/Lit", "OM Final Ground");
            material.SetColor("_BaseColor", new Color32(90, 112, 125, 255));
            ground.GetComponent<MeshRenderer>().sharedMaterial = material;
        }

        private static void PrepareBehaviorInspector()
        {
            var zone = new GameObject("Oscillating Spawn Zone").AddComponent<L09.SphereSpawnZone>();
            Set(zone, "spawnConfig", new L09.SpawnZone.SpawnConfiguration
            {
                movementDirection = L09.SpawnZone.SpawnConfiguration.MovementDirection.Forward,
                speed = new() { min = 1f, max = 2f }, angularSpeed = new() { min = 20f, max = 90f },
                oscillationDirection = L09.SpawnZone.SpawnConfiguration.MovementDirection.Upward,
                oscillationAmplitude = new() { min = 0.5f, max = 1.5f },
                oscillationFrequency = new() { min = 0.5f, max = 1f }
            });
            SelectOnly(zone);
        }

        private static void CombinedBehaviorFrame(int frame)
        {
            if (frame != 0) return;
            var factory = Factory<L09.ShapeFactory, L09.Shape>("09");
            for (int row = 0; row < 3; row++)
            {
                for (int i = 0; i < 16; i++)
                {
                    var shape = factory.Get(row, 0);
                    shape.transform.localPosition = new Vector3(-6.2f, -1.2f + row * 1.8f, 0f);
                    shape.transform.localScale = Vector3.one * 0.45f;
                    shape.SetColor(Color.HSVToRGB(0.07f + row * 0.25f, 0.72f, 0.97f));
                    shape.AddBehavior<L09.MovementShapeBehavior>().Velocity = Vector3.right * 2.2f;
                    shape.AddBehavior<L09.RotationShapeBehavior>().AngularVelocity = new Vector3(20f, 45f, 35f);
                    var oscillation = shape.AddBehavior<L09.OscillationShapeBehavior>();
                    oscillation.Offset = Vector3.up * 0.45f;
                    oscillation.Frequency = 0.6f;
                    shape.GameUpdate(i * 0.34f);
                }
            }
            Caption("Movement + Rotation + Oscillation");
        }

        private static void OscillationFrame(int frame)
        {
            if (frame != 0) return;
            var factory = Factory<L09.ShapeFactory, L09.Shape>("09");
            for (int i = 0; i < 17; i++)
            {
                var shape = factory.Get(1, 0);
                shape.transform.localPosition = new Vector3(-6.4f + i * 0.8f, 0f, 0f);
                shape.transform.localScale = Vector3.one * 0.48f;
                shape.SetColor(Color.HSVToRGB(0.48f + i * 0.012f, 0.65f, 0.98f));
                var behavior = shape.AddBehavior<L09.OscillationShapeBehavior>();
                behavior.Offset = Vector3.up * 1.7f;
                behavior.Frequency = 1f;
                shape.GameUpdate(i / 16f);
            }
            Caption("Frequency = 1     |     0 s  →  1 s");
        }

        private static void PrepareSatelliteInspector()
        {
            var zone = new GameObject("Satellite Spawn Zone").AddComponent<L10.SphereSpawnZone>();
            Set(zone, "spawnConfig", new L10.SpawnZone.SpawnConfiguration
            {
                satellite = new L10.SpawnZone.SpawnConfiguration.SatelliteConfiguration
                {
                    amount = new L10.IntRange { min = 2, max = 4 }, relativeScale = new() { min = 0.2f, max = 0.4f },
                    orbitRadius = new() { min = 1.3f, max = 2f }, orbitFrequency = new() { min = 0.2f, max = 0.5f }
                }
            });
            SelectOnly(zone);
        }

        private static void SatelliteFrame(int frame)
        {
            if (frame != 0) return;
            CreateSatellites(false);
        }

        private static void RestoredSatelliteFrame(int frame)
        {
            if (frame != 0) return;
            CreateSatellites(true);
        }

        private static void CreateSatellites(bool restore)
        {
            // The disabled game keeps the factory's registration and late-reference APIs active.
            var game = new GameObject("Game").AddComponent<L10.Game>();
            game.enabled = false;
            var factory = Factory<L10.ShapeFactory, L10.Shape>("10");
            Set(game, "shapeFactories", new[] { factory });
            game.RegisterFactories();
            Random.InitState(1010);
            for (int group = 0; group < 3; group++)
            {
                var focal = factory.Get(group, 0);
                focal.transform.localPosition = new Vector3(-4.6f + group * 4.6f, 0f, 0f);
                focal.transform.localScale = Vector3.one * 1.1f;
                focal.SetColor(Color.HSVToRGB(group * 0.3f + 0.06f, 0.75f, 0.95f));
                for (int i = 0; i < 5; i++)
                {
                    var satellite = factory.Get((group + i) % 3, 0);
                    satellite.transform.localScale = Vector3.one * 0.33f;
                    satellite.SetColor(Color.HSVToRGB(group * 0.3f + 0.14f, 0.55f, 0.98f));
                    satellite.AddBehavior<L10.SatelliteShapeBehavior>().Initialize(satellite, focal, 1.6f, 0.25f);
                    satellite.GameUpdate(i * 0.37f);
                }
            }
            if (restore) RestoreSatellites(game, factory);
            Caption(restore ? "Loaded shapes → resolved focal shapes → orbit update" : "One focal shape + five satellites");
        }

        private static void RestoreSatellites(L10.Game game, L10.ShapeFactory factory)
        {
            using var stream = new MemoryStream();
            using var binaryWriter = new BinaryWriter(stream, System.Text.Encoding.UTF8, true);
            var writer = new L10.GameDataWriter(binaryWriter);
            var originals = new List<L10.Shape>(game.Shapes);
            foreach (var shape in originals)
            {
                writer.Write(shape.ShapeId);
                shape.Save(writer);
            }
            game.BeginNewGame();
            stream.Position = 0;
            using var reader = new L10.GameDataReader(new BinaryReader(stream), 6);
            for (int i = 0; i < originals.Count; i++) factory.Get(reader.ReadInt(), 0).Load(reader);
            foreach (var shape in game.Shapes) shape.ResolveShapeInstances();
            foreach (var shape in game.Shapes) shape.GameUpdate(0.25f);
        }

        private static void PrepareLifecycleInspector()
        {
            var zone = new GameObject("Lifecycle Spawn Zone").AddComponent<L11.SphereSpawnZone>();
            Set(zone, "spawnConfig", new L11.SpawnZone.SpawnConfiguration
            {
                lifecycle = new L11.SpawnZone.SpawnConfiguration.LifecycleConfiguration
                {
                    growingDuration = new() { min = 0.5f, max = 1.5f },
                    adultDuration = new() { min = 2f, max = 4f }, dyingDuration = new() { min = 0.5f, max = 1.5f }
                }
            });
            SelectOnly(zone);
        }

        private static void GrowingFrame(int frame)
        {
            if (frame != 0) return;
            LifecycleShapes(false);
        }

        private static void DyingFrame(int frame)
        {
            if (frame != 0) return;
            LifecycleShapes(true);
        }

        private static void LifecycleShapes(bool dying)
        {
            var game = new GameObject("Game").AddComponent<L11.Game>();
            game.enabled = false;
            var factory = Factory<L11.ShapeFactory, L11.Shape>("11");
            Set(game, "shapeFactories", new[] { factory });
            game.RegisterFactories();
            for (int i = 0; i < 7; i++)
            {
                var shape = factory.Get(0, 0);
                shape.transform.localPosition = new Vector3(-5.7f + i * 1.9f, 0f, 0f);
                shape.transform.localRotation = Quaternion.Euler(18f, 25f, 12f);
                shape.transform.localScale = Vector3.one * 1.15f;
                shape.SetColor(Color.HSVToRGB(dying ? 0.07f : 0.53f, 0.7f, 0.97f));
                if (dying) shape.AddBehavior<L11.DyingShapeBehavior>().Initialize(shape, 2f);
                else shape.AddBehavior<L11.GrowingShapeBehavior>().Initialize(shape, 2f);
                shape.GameUpdate(dying ? 0.2f + i * 0.25f : 0.2f + i * 0.3f);
            }
            Caption(dying ? "Dying duration = 2 s     |     Age increases →" : "Growing duration = 2 s     |     Age increases →");
        }

        private static void PrepareAutomaticInspector()
        {
            var zone = new GameObject("Automatic Spawn Zone").AddComponent<L12.SphereSpawnZone>();
            Set(zone, "spawnSpeed", 12f);
            SelectOnly(zone);
        }

        private static void PrepareKillZoneInspector()
        {
            var item = new GameObject("Kill Zone");
            item.AddComponent<BoxCollider>().isTrigger = true;
            var body = item.AddComponent<Rigidbody>();
            body.useGravity = false;
            body.isKinematic = true;
            var zone = item.AddComponent<L12.KillZone>();
            Set(zone, "dyingDuration", 1f);
            SelectOnly(zone);
        }

        private static void PrepareLifeZone()
        {
            PrepareGameView();
            var item = new GameObject("Life Zone");
            item.transform.position = new Vector3(0f, 0.5f, 0f);
            var collider = item.AddComponent<SphereCollider>();
            collider.isTrigger = true;
            collider.radius = 3.0f;
            var body = item.AddComponent<Rigidbody>();
            body.useGravity = false;
            body.isKinematic = true;
            item.AddComponent<L12.LifeZone>();
            var line = new GameObject("Life Zone Boundary").AddComponent<LineRenderer>();
            line.positionCount = 97;
            line.loop = true;
            line.startWidth = line.endWidth = 0.035f;
            line.sharedMaterial = ScreenshotScene.Material("Universal Render Pipeline/Unlit", "OM Final Boundary");
            line.sharedMaterial.SetColor("_BaseColor", new Color32(75, 216, 170, 255));
            for (int i = 0; i < 97; i++)
            {
                float angle = i * Mathf.PI * 2f / 96f;
                line.SetPosition(i, item.transform.position + new Vector3(Mathf.Cos(angle), Mathf.Sin(angle), -0.2f) * 3f);
            }
        }

        private static void LifeZoneFrame(int frame)
        {
            if (frame != 0)
            {
                var runningGame = Object.FindAnyObjectByType<L12.Game>();
                runningGame.Step(0.12f);
                if (frame == 13 && (runningGame.Shapes.Count == 0 || runningGame.Shapes.Count >= 90))
                    throw new InvalidOperationException("Life-zone capture must contain survivors and shapes removed by trigger exits.");
                return;
            }
            var game = new GameObject("Game").AddComponent<L12.Game>();
            game.enabled = false;
            var factory = Factory<L12.ShapeFactory, L12.Shape>("12");
            Set(game, "shapeFactories", new[] { factory });
            game.RegisterFactories();
            Random.InitState(1212);
            for (int i = 0; i < 90; i++)
            {
                var shape = factory.Get(i % 3, 0);
                Vector2 point = Random.insideUnitCircle * 2.4f;
                shape.transform.localPosition = new Vector3(point.x, point.y + 0.5f, Random.Range(-0.3f, 0.3f));
                shape.transform.localScale = Vector3.one * Random.Range(0.2f, 0.4f);
                shape.SetColor(Color.HSVToRGB(Random.Range(0.32f, 0.60f), 0.75f, 0.96f));
                shape.AddBehavior<L12.MovementShapeBehavior>().Velocity = Vector3.right * 1.2f;
            }
            Physics.SyncTransforms();
            Caption("Life zone     |     Leaving shapes disappear");
        }

        private static void Caption(string value)
        {
            var canvas = new GameObject("Capture Caption", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var item = new GameObject("Caption", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(canvas.transform, false);
            var rect = item.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0f, 1f);
            rect.anchorMax = Vector2.one;
            rect.pivot = new Vector2(0.5f, 1f);
            rect.anchoredPosition = new Vector2(0f, -14f);
            rect.sizeDelta = new Vector2(-30f, 35f);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 19;
            text.color = Color.white;
            text.alignment = TextAnchor.UpperCenter;
            text.text = value;
        }

        private static void SelectOnly(Component component)
        {
            foreach (var other in component.GetComponents<Component>())
                InternalEditorUtility.SetIsInspectorExpanded(other, other == component);
            Selection.activeGameObject = component.gameObject;
        }

        private static void Set(Object target, string name, object value)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            throw new MissingFieldException(target.GetType().FullName, name);
        }
    }

    internal abstract class ScreenshotFinalSpawnZoneEditor : Editor
    {
        protected abstract string[] Fields { get; }

        public override void OnInspectorGUI()
        {
            serializedObject.Update();
            using (new EditorGUI.DisabledScope(true))
                EditorGUILayout.PropertyField(serializedObject.FindProperty("m_Script"));
            var config = serializedObject.FindProperty("spawnConfig");
            foreach (var name in Fields)
            {
                var field = name == "spawnSpeed" ? serializedObject.FindProperty(name) : config.FindPropertyRelative(name);
                field.isExpanded = true;
                var nested = field.Copy();
                var end = field.GetEndProperty();
                while (nested.NextVisible(true) && !SerializedProperty.EqualContents(nested, end))
                    nested.isExpanded = true;
                EditorGUILayout.PropertyField(field, true);
            }
            serializedObject.ApplyModifiedProperties();
        }
    }

    [CustomEditor(typeof(L09.SphereSpawnZone))]
    internal sealed class ScreenshotSpawn09Editor : ScreenshotFinalSpawnZoneEditor
    {
        protected override string[] Fields => new[] { "speed", "angularSpeed", "oscillationDirection", "oscillationAmplitude", "oscillationFrequency" };
    }

    [CustomEditor(typeof(L10.SphereSpawnZone))]
    internal sealed class ScreenshotSpawn10Editor : ScreenshotFinalSpawnZoneEditor
    {
        protected override string[] Fields => new[] { "satellite" };
    }

    [CustomEditor(typeof(L11.SphereSpawnZone))]
    internal sealed class ScreenshotSpawn11Editor : ScreenshotFinalSpawnZoneEditor
    {
        protected override string[] Fields => new[] { "lifecycle" };
    }

    [CustomEditor(typeof(L12.SphereSpawnZone))]
    internal sealed class ScreenshotSpawn12Editor : ScreenshotFinalSpawnZoneEditor
    {
        protected override string[] Fields => new[] { "spawnSpeed" };
    }

    [CustomEditor(typeof(L12.KillZone))]
    internal sealed class ScreenshotKillZone12Editor : Editor
    {
        public override void OnInspectorGUI()
        {
            DrawDefaultInspector();
            var component = (L12.KillZone)target;
            var collider = new SerializedObject(component.GetComponent<BoxCollider>());
            collider.Update();
            EditorGUILayout.Space();
            EditorGUILayout.LabelField("Box Collider", EditorStyles.boldLabel);
            EditorGUILayout.PropertyField(collider.FindProperty("m_IsTrigger"));
            collider.ApplyModifiedProperties();
            var body = new SerializedObject(component.GetComponent<Rigidbody>());
            body.Update();
            EditorGUILayout.Space();
            EditorGUILayout.LabelField("Rigidbody", EditorStyles.boldLabel);
            EditorGUILayout.PropertyField(body.FindProperty("m_UseGravity"));
            EditorGUILayout.PropertyField(body.FindProperty("m_IsKinematic"));
            body.ApplyModifiedProperties();
        }
    }
}
