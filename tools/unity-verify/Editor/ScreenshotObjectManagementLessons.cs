using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using UnityEditor;
using UnityEditor.Events;
using UnityEditor.SceneManagement;
using UnityEditorInternal;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;
using UnityEngine.Events;
using L01 = CSharpLearn.ObjectManagement.Lesson01;
using L02 = CSharpLearn.ObjectManagement.Lesson02;
using L03 = CSharpLearn.ObjectManagement.Lesson03;
using L04 = CSharpLearn.ObjectManagement.Lesson04;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static class ScreenshotObjectManagementLessons
    {
        private const string Prefix = "object-management/";
        private const string LevelOne = ScreenshotScene.Generated + "/ObjectManagementShotLevel1.unity";
        private const string LevelTwo = ScreenshotScene.Generated + "/ObjectManagementShotLevel2.unity";
        private static string savePath;

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return new Screenshot(Prefix + "01-persisting-objects/prefab", "InspectorWindow", 560, 700,
                () => SelectOnly(CubePrefab()));
            yield return new Screenshot(Prefix + "01-persisting-objects/created", "GameView", 850, 560,
                PreparePersistence, play: true, beforePlayFrame: frame => PersistenceFrame(frame, false));
            yield return new Screenshot(Prefix + "01-persisting-objects/restored", "GameView", 850, 560,
                PreparePersistence, play: true, beforePlayFrame: frame => PersistenceFrame(frame, true),
                restoreWindow: RemoveSave);

            yield return new Screenshot(Prefix + "02-object-variety/factory", "InspectorWindow", 570, 560,
                () => Selection.activeObject = Factory<L02.ShapeFactory>());
            yield return new Screenshot(Prefix + "02-object-variety/variety", "GameView", 850, 560,
                () => PrepareVariety<L02.Game, L02.ShapeFactory>(), play: true,
                beforePlayFrame: frame => VarietyFrame<L02.Game>(frame, false));
            yield return new Screenshot(Prefix + "02-object-variety/colors", "GameView", 850, 560,
                () => PrepareVariety<L02.Game, L02.ShapeFactory>(), play: true,
                beforePlayFrame: frame => VarietyFrame<L02.Game>(frame, true));

            yield return new Screenshot(Prefix + "03-reusing-objects/pool", "SceneHierarchyWindow", 570, 380,
                () => PrepareVariety<L03.Game, L03.ShapeFactory>(), play: true,
                beforePlayFrame: PoolFrame, configureWindow: ExpandHierarchy);
            yield return new Screenshot(Prefix + "03-reusing-objects/reused", "GameView", 850, 560,
                () => PrepareVariety<L03.Game, L03.ShapeFactory>(), play: true,
                beforePlayFrame: ReusedFrame);
            yield return new Screenshot(Prefix + "03-reusing-objects/rates", "GameView", 850, 560,
                PrepareRates, play: true, beforePlayFrame: RatesFrame);

            yield return new Screenshot(Prefix + "04-multiple-scenes/levels", "SceneHierarchyWindow", 590, 420,
                PrepareLevelHierarchy, configureWindow: ExpandHierarchy);
            yield return new Screenshot(Prefix + "04-multiple-scenes/loaded", "GameView", 850, 560,
                PrepareLevels, play: true, playFrames: 60,
                beforePlayFrame: frame => LevelFrame(frame, false));
            yield return new Screenshot(Prefix + "04-multiple-scenes/reloaded", "GameView", 850, 560,
                PrepareLevels, play: true, playFrames: 100,
                beforePlayFrame: frame => LevelFrame(frame, true));
        }

        private static Material Material(string name, Color color, bool instanced = false)
        {
            var shader = instanced ? "CSharpLearn/URP Instanced Shape" : "Universal Render Pipeline/Lit";
            var material = ScreenshotScene.Material(shader, "Object Management " + name);
            material.SetColor(instanced ? "_ShapeColor" : "_BaseColor", color);
            material.enableInstancing = instanced;
            EditorUtility.SetDirty(material);
            return material;
        }

        private static void Lighting()
        {
            RenderSettings.ambientLight = new Color(0.45f, 0.45f, 0.45f);
            ScreenshotScene.Light(new Vector3(40f, -35f, 0f));
            ScreenshotScene.Camera(new Vector3(8f, 9f, -13f), new Vector3(0f, 0.6f, 0f), 5.4f);
        }

        private static void Ground(string name, Color color)
        {
            var ground = GameObject.CreatePrimitive(PrimitiveType.Cube);
            ground.name = name;
            ground.transform.position = new Vector3(0f, -0.3f, 0f);
            ground.transform.localScale = new Vector3(12f, 0.5f, 8f);
            ground.GetComponent<MeshRenderer>().sharedMaterial = Material(name, color);
        }

        private static L01.PersistableObject CubePrefab()
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = "Persistable Cube";
            cube.GetComponent<MeshRenderer>().sharedMaterial = Material("Cube", new Color32(231, 171, 71, 255));
            cube.AddComponent<L01.PersistableObject>();
            var prefab = PrefabUtility.SaveAsPrefabAsset(cube, ScreenshotScene.Generated + "/PersistableCube.prefab");
            Object.DestroyImmediate(cube);
            return prefab.GetComponent<L01.PersistableObject>();
        }

        private static void PreparePersistence()
        {
            Lighting();
            Ground("Ground", new Color32(130, 153, 163, 255));
            var host = new GameObject("Game");
            host.SetActive(false);
            var storage = host.AddComponent<L01.PersistentStorage>();
            var game = host.AddComponent<L01.Game>();
            Set(game, "prefab", CubePrefab());
            Set(game, "storage", storage);
            game.enabled = false;
            host.SetActive(true);
            savePath = Path.Combine(Path.GetTempPath(), "object-management-shot-" + Guid.NewGuid().ToString("N"));
            storage.SavePath = savePath;
        }

        private static void PersistenceFrame(int frame, bool restore)
        {
            if (frame != 0) return;
            var game = Object.FindAnyObjectByType<L01.Game>();
            for (int i = 0; i < 6; i++) Arrange(game.CreateShape().transform, i);
            if (!restore) return;
            game.SaveGame();
            game.BeginNewGame();
            if (!game.LoadGame() || game.Shapes.Count != 6)
                throw new InvalidOperationException("The persistence screenshot could not restore six cubes.");
        }

        private static TFactory Factory<TFactory>() where TFactory : L02.ShapeFactory
        {
            var path = ScreenshotScene.Generated + "/" + typeof(TFactory).Namespace.Split('.')[2] + "ShapeFactory.asset";
            var factory = AssetDatabase.LoadAssetAtPath<TFactory>(path);
            if (!factory)
            {
                factory = ScriptableObject.CreateInstance<TFactory>();
                AssetDatabase.CreateAsset(factory, path);
            }
            factory.name = typeof(TFactory).Namespace.Split('.')[2] + "ShapeFactory";
            var types = new[] { PrimitiveType.Cube, PrimitiveType.Sphere, PrimitiveType.Capsule };
            var prefabs = new L02.Shape[types.Length];
            for (int i = 0; i < types.Length; i++)
            {
                var item = GameObject.CreatePrimitive(types[i]);
                item.name = types[i].ToString();
                item.AddComponent<L02.Shape>();
                item.GetComponent<MeshRenderer>().sharedMaterial = Material("Shape White", Color.white, true);
                var prefab = PrefabUtility.SaveAsPrefabAsset(item, ScreenshotScene.Generated + "/Shape" + types[i] + ".prefab");
                prefabs[i] = prefab.GetComponent<L02.Shape>();
                Object.DestroyImmediate(item);
            }
            Set(factory, "prefabs", prefabs);
            var matte = Material("Shape Matte", Color.white, true);
            matte.SetFloat("_Metallic", 0f);
            matte.SetFloat("_Smoothness", 0.05f);
            var glossy = Material("Shape Glossy", Color.white, true);
            glossy.SetFloat("_Metallic", 0.8f);
            glossy.SetFloat("_Smoothness", 0.95f);
            Set(factory, "materials", new[] { matte, glossy });
            if (factory is L03.ShapeFactory) Set(factory, "recycle", true);
            EditorUtility.SetDirty(factory);
            AssetDatabase.SaveAssets();
            return factory;
        }

        private static TGame PrepareVariety<TGame, TFactory>()
            where TGame : L02.Game where TFactory : L02.ShapeFactory
        {
            Lighting();
            Ground("Ground", new Color32(130, 153, 163, 255));
            var host = new GameObject("Game");
            host.SetActive(false);
            var storage = host.AddComponent<L02.PersistentStorage>();
            var game = host.AddComponent<TGame>();
            Set(game, "shapeFactory", Factory<TFactory>());
            Set(game, "storage", storage);
            game.enabled = false;
            host.SetActive(true);
            return game;
        }

        private static void VarietyFrame<TGame>(int frame, bool colors) where TGame : L02.Game
        {
            if (frame != 0) return;
            var game = Object.FindAnyObjectByType<TGame>();
            var factory = (L02.ShapeFactory)Get(game, "shapeFactory");
            for (int i = 0; i < 6; i++)
            {
                var shape = factory.Get(i % 3, i / 3);
                Arrange(shape.transform, i);
                if (colors) shape.SetColor(Color.HSVToRGB(i / 6f, 0.75f, 0.95f));
            }
        }

        private static void PrepareRates()
        {
            var game = PrepareVariety<L03.Game, L03.ShapeFactory>();
            game.enabled = true;
            new GameObject("EventSystem", typeof(UnityEngine.EventSystems.EventSystem),
                typeof(UnityEngine.InputSystem.UI.InputSystemUIInputModule));
            var canvasObject = new GameObject("Canvas", typeof(RectTransform), typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            canvasObject.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            var panel = new GameObject("Speed Controls", typeof(RectTransform), typeof(Image));
            panel.transform.SetParent(canvasObject.transform, false);
            Rect(panel.GetComponent<RectTransform>(), new Vector2(20f, -20f), new Vector2(420f, 106f));
            panel.GetComponent<Image>().color = new Color(0.08f, 0.12f, 0.18f, 0.95f);
            SpeedSlider(panel.transform, "Creation Speed", 8f, 17f, game.SetCreationSpeed);
            SpeedSlider(panel.transform, "Destruction Speed", 3f, 62f, game.SetDestructionSpeed);
        }

        private static void RatesFrame(int frame)
        {
            if (frame != 0) return;
            var game = Object.FindAnyObjectByType<L03.Game>();
            for (int i = 0; i < 6; i++) Arrange(game.CreateShape().transform, i);
        }

        private static void SpeedSlider(Transform parent, string label, float value, float y, UnityAction<float> changed)
        {
            var labelObject = new GameObject(label + " Label", typeof(RectTransform), typeof(Text));
            labelObject.transform.SetParent(parent, false);
            Rect(labelObject.GetComponent<RectTransform>(), new Vector2(14f, -y), new Vector2(180f, 28f));
            var text = labelObject.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 16;
            text.color = Color.white;
            text.text = label + "  " + value;

            var sliderObject = new GameObject(label, typeof(RectTransform), typeof(Image), typeof(Slider));
            sliderObject.transform.SetParent(parent, false);
            Rect(sliderObject.GetComponent<RectTransform>(), new Vector2(205f, -y), new Vector2(195f, 22f));
            sliderObject.GetComponent<Image>().color = new Color32(59, 75, 93, 255);
            var fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
            fill.transform.SetParent(sliderObject.transform, false);
            fill.GetComponent<Image>().color = new Color32(69, 172, 202, 255);
            var fillRect = fill.GetComponent<RectTransform>();
            fillRect.anchorMin = Vector2.zero;
            fillRect.anchorMax = Vector2.one;
            fillRect.offsetMin = fillRect.offsetMax = Vector2.zero;
            var handle = new GameObject("Handle", typeof(RectTransform), typeof(Image));
            handle.transform.SetParent(sliderObject.transform, false);
            var handleRect = handle.GetComponent<RectTransform>();
            handleRect.anchorMin = new Vector2(0f, 0f);
            handleRect.anchorMax = new Vector2(0f, 1f);
            handleRect.sizeDelta = new Vector2(12f, 4f);
            var slider = sliderObject.GetComponent<Slider>();
            slider.fillRect = fillRect;
            slider.handleRect = handleRect;
            slider.targetGraphic = handle.GetComponent<Image>();
            slider.maxValue = 10f;
            UnityEventTools.AddPersistentListener(slider.onValueChanged, changed);
            slider.value = value;
        }

        private static void Rect(RectTransform rect, Vector2 position, Vector2 size)
        {
            rect.anchorMin = rect.anchorMax = new Vector2(0f, 1f);
            rect.pivot = new Vector2(0f, 1f);
            rect.anchoredPosition = position;
            rect.sizeDelta = size;
        }

        private static void PoolFrame(int frame)
        {
            if (frame != 0) return;
            var game = Object.FindAnyObjectByType<L03.Game>();
            for (int i = 0; i < 6; i++) game.CreateShape();
            game.BeginNewGame();
            Selection.activeGameObject = game.gameObject;
            foreach (var window in Resources.FindObjectsOfTypeAll<EditorWindow>())
                if (window.GetType().Name == "SceneHierarchyWindow") ExpandHierarchy(window);
        }

        private static void ReusedFrame(int frame)
        {
            if (frame != 0) return;
            var game = Object.FindAnyObjectByType<L03.Game>();
            for (int i = 0; i < 6; i++) game.CreateShape();
            game.BeginNewGame();
            for (int i = 0; i < 6; i++)
            {
                var shape = game.CreateShape();
                Arrange(shape.transform, i);
                shape.SetColor(Color.HSVToRGB(i / 6f, 0.65f, 0.95f));
            }
        }

        private static void PrepareLevels()
        {
            CreateLevelScenes();
            var game = PrepareVariety<L04.Game, L04.ShapeFactory>();
            Object.DestroyImmediate(GameObject.Find("Ground"));
            Object.DestroyImmediate(GameObject.Find("Directional Light"));
            Set(game, "levelScenes", new[] { LevelOne, LevelTwo });
        }

        private static void PrepareLevelHierarchy()
        {
            PrepareLevels();
            var level = EditorSceneManager.OpenScene(LevelOne, OpenSceneMode.Additive);
            SceneManager.SetActiveScene(level);
            Selection.activeGameObject = GameObject.Find("Level 1 Ground");
        }

        private static void CreateLevelScenes()
        {
            var previous = SceneManager.GetActiveScene();
            if (string.IsNullOrEmpty(previous.path))
                EditorSceneManager.SaveScene(previous, ScreenshotScene.Generated + "/ObjectManagementShotMain.unity");
            var scenes = new List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
            var paths = new[] { LevelOne, LevelTwo };
            var colors = new[] { new Color32(126, 168, 157, 255), new Color32(166, 130, 139, 255) };
            for (int i = 0; i < paths.Length; i++)
            {
                var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
                SceneManager.SetActiveScene(scene);
                ScreenshotScene.Light(new Vector3(40f, -35f, 0f));
                Ground("Level " + (i + 1) + " Ground", colors[i]);
                EditorSceneManager.SaveScene(scene, paths[i]);
                EditorSceneManager.CloseScene(scene, true);
                scenes.RemoveAll(entry => entry.path == paths[i]);
                scenes.Add(new EditorBuildSettingsScene(paths[i], true));
            }
            SceneManager.SetActiveScene(previous);
            EditorBuildSettings.scenes = scenes.ToArray();
        }

        private static void LevelFrame(int frame, bool reload)
        {
            var game = Object.FindAnyObjectByType<L04.Game>();
            if (frame == 0 && !game.SwitchLevel(1))
                throw new InvalidOperationException("The level screenshot could not start loading.");
            if (frame == 20)
            {
                if (game.IsLoading || game.CurrentLevel != 1)
                    throw new InvalidOperationException("The first screenshot level did not finish loading.");
                for (int i = 0; i < 6; i++) Arrange(game.CreateShape().transform, i);
                if (reload && !game.SwitchLevel(1))
                    throw new InvalidOperationException("The level screenshot could not start reloading.");
            }
            if (frame == 59 && (game.IsLoading || game.CurrentLevel != 1 || game.Shapes.Count != (reload ? 0 : 6)))
                throw new InvalidOperationException("The level screenshot did not reach the expected state.");
        }

        private static void Arrange(Transform shape, int index)
        {
            shape.localPosition = new Vector3((index % 3 - 1) * 2.7f, 0.8f, (index / 3 - 0.5f) * 3f);
            shape.localRotation = Quaternion.Euler(index * 13f, index * 29f, index * 7f);
            shape.localScale = Vector3.one * (0.9f + index * 0.08f);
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

        private static object Get(Object target, string name)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly);
                if (field != null) return field.GetValue(target);
            }
            throw new MissingFieldException(target.GetType().FullName, name);
        }

        private static void SelectOnly(Component component)
        {
            foreach (var other in component.GetComponents<Component>())
                InternalEditorUtility.SetIsInspectorExpanded(other, other == component || other is Transform);
            Selection.activeGameObject = component.gameObject;
        }

        private static void ExpandHierarchy(EditorWindow window)
        {
            var method = window.GetType().GetMethod("SetExpandedRecursive",
                BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic, null,
                new[] { typeof(EntityId), typeof(bool) }, null);
            if (method == null) throw new MissingMethodException(window.GetType().Name, "SetExpandedRecursive");
            for (int i = 0; i < SceneManager.sceneCount; i++)
                foreach (var root in SceneManager.GetSceneAt(i).GetRootGameObjects())
                    method.Invoke(window, new object[] { root.GetEntityId(), true });
            window.Repaint();
        }

        private static void RemoveSave()
        {
            if (savePath != null && File.Exists(savePath)) File.Delete(savePath);
            savePath = null;
        }
    }

    // Keep the two lists open while capturing their registration order.
    [CustomEditor(typeof(L02.ShapeFactory), true)]
    internal sealed class ScreenshotShapeFactoryEditor : Editor
    {
        public override void OnInspectorGUI()
        {
            serializedObject.Update();
            using (new EditorGUI.DisabledScope(true))
                EditorGUILayout.PropertyField(serializedObject.FindProperty("m_Script"));
            foreach (string name in new[] { "prefabs", "materials" })
            {
                var property = serializedObject.FindProperty(name);
                property.isExpanded = true;
                EditorGUILayout.PropertyField(property, true);
            }
            var recycle = serializedObject.FindProperty("recycle");
            if (recycle != null) EditorGUILayout.PropertyField(recycle);
            serializedObject.ApplyModifiedProperties();
        }
    }
}

