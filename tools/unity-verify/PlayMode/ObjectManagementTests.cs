using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using CSharpLearn.ObjectManagement.Lesson01;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using L01 = CSharpLearn.ObjectManagement.Lesson01;
using L02 = CSharpLearn.ObjectManagement.Lesson02;
using L03 = CSharpLearn.ObjectManagement.Lesson03;
using L04 = CSharpLearn.ObjectManagement.Lesson04;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public class ObjectManagementInputTests : InputTestFixture
    {
        [Test]
        public void Objects01_KeyboardAndGamepadProvideAllLessonCommands()
        {
            var keyboard = InputSystem.AddDevice<Keyboard>();
            var gamepad = InputSystem.AddDevice<Gamepad>();
            AssertCommand(keyboard.cKey, () => ObjectInput.CreatePressed);
            AssertCommand(gamepad.buttonSouth, () => ObjectInput.CreatePressed);
            AssertCommand(keyboard.nKey, () => ObjectInput.ResetPressed);
            AssertCommand(gamepad.rightShoulder, () => ObjectInput.ResetPressed);
            AssertCommand(keyboard.sKey, () => ObjectInput.SavePressed);
            AssertCommand(gamepad.buttonNorth, () => ObjectInput.SavePressed);
            AssertCommand(keyboard.lKey, () => ObjectInput.LoadPressed);
            AssertCommand(gamepad.buttonWest, () => ObjectInput.LoadPressed);
            AssertCommand(keyboard.xKey, () => L03.ObjectInput.DestroyPressed);
            AssertCommand(gamepad.buttonEast, () => L03.ObjectInput.DestroyPressed);
            AssertCommand(keyboard.digit1Key, () => L04.ObjectInput.RequestedLevel == 1);
            AssertCommand(gamepad.leftTrigger, () => L04.ObjectInput.RequestedLevel == 1);
            AssertCommand(keyboard.digit2Key, () => L04.ObjectInput.RequestedLevel == 2);
            AssertCommand(gamepad.rightTrigger, () => L04.ObjectInput.RequestedLevel == 2);
        }

        void AssertCommand(ButtonControl button, Func<bool> isPressed)
        {
            Press(button);
            Assert.That(isPressed(), Is.True, button.path);
            Release(button);
            InputSystem.Update();
            Assert.That(isPressed(), Is.False, button.path);
        }
    }

    public class ObjectManagementTests
    {
        readonly List<Object> resources = new List<Object>();
        readonly HashSet<Scene> initialScenes = new HashSet<Scene>();
        string temporaryDirectory;

        string SavePath => Path.Combine(temporaryDirectory, "objects.save");

        [SetUp]
        public void PrepareTemporaryStorage()
        {
            temporaryDirectory = Path.Combine(Path.GetTempPath(), "csharp-learn-object-management", Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(temporaryDirectory);
            initialScenes.Clear();
            for (int i = 0; i < SceneManager.sceneCount; i++)
                initialScenes.Add(SceneManager.GetSceneAt(i));
        }

        [UnityTearDown]
        public IEnumerator RemoveCreatedResources()
        {
            for (int i = resources.Count - 1; i >= 0; i--)
                if (resources[i] != null) Object.DestroyImmediate(resources[i]);
            resources.Clear();
            var addedScenes = new List<Scene>();
            for (int i = 0; i < SceneManager.sceneCount; i++)
            {
                var scene = SceneManager.GetSceneAt(i);
                if (!initialScenes.Contains(scene)) addedScenes.Add(scene);
            }
            foreach (var scene in addedScenes)
            {
                if (scene.IsValid() && scene.isLoaded)
                {
                    var operation = SceneManager.UnloadSceneAsync(scene);
                    if (operation != null) yield return operation;
                }
            }
            Directory.Delete(temporaryDirectory, true);
            yield return null;
        }

        [Test]
        public void Objects01_LoadRestoresSavedObjectCount()
        {
            var game = PersistingGame();
            Track(game.CreateShape());
            Track(game.CreateShape());
            game.SaveGame();
            Track(game.CreateShape());
            Assert.That(game.LoadGame(), Is.True);
            TrackAll(game.Shapes);
            Assert.That(game.Shapes.Count, Is.EqualTo(2));
        }

        [Test]
        public void Objects01_LoadRestoresPositionRotationAndScale()
        {
            var game = PersistingGame();
            var shape = Track(game.CreateShape());
            SetTransform(shape.transform);
            game.SaveGame();
            shape.transform.localPosition = Vector3.zero;
            shape.transform.localRotation = Quaternion.identity;
            shape.transform.localScale = Vector3.one;
            Assert.That(game.LoadGame(), Is.True);
            TrackAll(game.Shapes);
            AssertTransform(game.Shapes[0].transform);
        }

        [Test]
        public void Objects01_BeginNewGameEmptiesManagedObjects()
        {
            var game = PersistingGame();
            Track(game.CreateShape());
            game.BeginNewGame();
            Assert.That(game.Shapes.Count, Is.Zero);
        }

        [Test]
        public void Objects01_MissingSaveKeepsCurrentObjects()
        {
            var game = PersistingGame();
            var shape = Track(game.CreateShape());
            Assert.That(game.LoadGame(), Is.False);
            Assert.That(game.Shapes, Is.EqualTo(new[] { shape }));
        }

        [Test]
        public void Objects01_TruncatedSaveKeepsCurrentObjects()
        {
            var game = PersistingGame();
            var shape = Track(game.CreateShape());
            using (var writer = new BinaryWriter(File.Create(SavePath)))
            {
                writer.Write(1);
                writer.Write(4f);
            }
            Assert.That(game.LoadGame(), Is.False);
            Assert.That(game.Shapes, Is.EqualTo(new[] { shape }));
        }

        [Test]
        public void Objects02_FactoryCreatesRequestedShapeAndMaterial()
        {
            var factory = Factory<L02.ShapeFactory>();
            var shape = Track(factory.Get(1, 1));
            Assert.That(shape.ShapeId, Is.EqualTo(1));
            Assert.That(shape.MaterialId, Is.EqualTo(1));
            Assert.That(shape.GetComponent<MeshFilter>().sharedMesh,
                Is.EqualTo(Get<L02.Shape[]>(factory, "prefabs")[1].GetComponent<MeshFilter>().sharedMesh));
        }

        [Test]
        public void Objects02_LoadRestoresShapeMaterialAndColor()
        {
            var game = VarietyGame<L02.Game>(Factory<L02.ShapeFactory>());
            var shape = Track(game.CreateShape());
            var expectedId = shape.ShapeId;
            var expectedMaterial = shape.MaterialId;
            var expectedColor = new Color(0.15f, 0.4f, 0.75f, 1f);
            shape.SetColor(expectedColor);
            game.SaveGame();
            Assert.That(game.LoadGame(), Is.True);
            TrackAll(game.Shapes);
            Assert.That(game.Shapes[0].ShapeId, Is.EqualTo(expectedId));
            Assert.That(game.Shapes[0].MaterialId, Is.EqualTo(expectedMaterial));
            Assert.That(game.Shapes[0].Color, Is.EqualTo(expectedColor));
        }

        [Test]
        public void Objects02_VersionZeroUsesFirstShapeAndWhiteColor()
        {
            var game = VarietyGame<L02.Game>(Factory<L02.ShapeFactory>());
            using (var writer = new BinaryWriter(File.Create(SavePath)))
            {
                writer.Write(1);
                WriteTransform(writer);
            }
            Assert.That(game.LoadGame(), Is.True);
            TrackAll(game.Shapes);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            Assert.That(game.Shapes[0].ShapeId, Is.Zero);
            Assert.That(game.Shapes[0].MaterialId, Is.Zero);
            Assert.That(game.Shapes[0].Color, Is.EqualTo(Color.white));
            AssertTransform(game.Shapes[0].transform);
        }

        [Test]
        public void Objects02_InvalidShapeIdKeepsCurrentObjects()
        {
            var game = VarietyGame<L02.Game>(Factory<L02.ShapeFactory>());
            var shape = Track(game.CreateShape());
            WriteVersionOne(99);
            Assert.That(game.LoadGame(), Is.False);
            Assert.That(game.Shapes, Is.EqualTo(new[] { shape }));
        }

        [Test]
        public void Objects02_FutureSaveVersionKeepsCurrentObjects()
        {
            var game = VarietyGame<L02.Game>(Factory<L02.ShapeFactory>());
            var shape = Track(game.CreateShape());
            File.WriteAllBytes(SavePath, BitConverter.GetBytes(-99));
            Assert.That(game.LoadGame(), Is.False);
            Assert.That(game.Shapes, Is.EqualTo(new[] { shape }));
        }

        [Test]
        public void Objects02_SetColorUpdatesVisibleUrpMaterialColor()
        {
            var factory = Factory<L02.ShapeFactory>();
            var shape = Track(factory.Get(0));
            var color = new Color(0.2f, 0.6f, 0.8f, 1f);
            shape.SetColor(color);
            var block = new MaterialPropertyBlock();
            shape.GetComponent<MeshRenderer>().GetPropertyBlock(block);
            Assert.That(block.GetColor("_BaseColor"), Is.EqualTo(color));
        }

        [Test]
        public void Objects03_ReclaimedShapeIsReturnedByNextRequest()
        {
            var factory = Factory<L03.ShapeFactory>();
            Set(factory, "recycle", true);
            var shape = Track(factory.Get(0));
            factory.Reclaim(shape);
            Assert.That(shape.gameObject.activeSelf, Is.False);
            var reused = Track(factory.Get(0));
            Assert.That(reused, Is.SameAs(shape));
            Assert.That(reused.gameObject.activeSelf, Is.True);
        }

        [Test]
        public void Objects03_DifferentShapeTypesUseSeparatePools()
        {
            var factory = Factory<L03.ShapeFactory>();
            Set(factory, "recycle", true);
            var cube = Track(factory.Get(0));
            factory.Reclaim(cube);
            var sphere = Track(factory.Get(1));
            Assert.That(sphere, Is.Not.SameAs(cube));
            Assert.That(sphere.ShapeId, Is.EqualTo(1));
            Assert.That(cube.gameObject.activeSelf, Is.False);
        }

        [UnityTest]
        public IEnumerator Objects03_DisabledRecyclingDestroysReturnedShape()
        {
            var factory = Factory<L03.ShapeFactory>();
            Set(factory, "recycle", false);
            var shape = Track(factory.Get(0));
            factory.Reclaim(shape);
            yield return null;
            Assert.That(shape == null, Is.True);
        }

        [Test]
        public void Objects03_CreationSpeedRetainsFractionalProgress()
        {
            var game = VarietyGame<L03.Game>(Factory<L03.ShapeFactory>());
            game.CreationSpeed = 2f;
            game.Advance(0.3f);
            Assert.That(game.Shapes.Count, Is.Zero);
            game.Advance(0.3f);
            TrackAll(game.Shapes);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
        }

        [Test]
        public void Objects03_DestructionSpeedRemovesMultipleShapesDuringLongFrame()
        {
            var game = VarietyGame<L03.Game>(Factory<L03.ShapeFactory>());
            for (int i = 0; i < 4; i++) Track(game.CreateShape());
            game.DestructionSpeed = 3f;
            game.Advance(1f);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
        }

        [Test]
        public void Objects03_NewGameReturnsAllShapesToTheirPools()
        {
            var factory = Factory<L03.ShapeFactory>();
            Set(factory, "recycle", true);
            var game = VarietyGame<L03.Game>(factory);
            var shape = Track(game.CreateShape());
            var id = shape.ShapeId;
            game.BeginNewGame();
            Assert.That(game.Shapes.Count, Is.Zero);
            Assert.That(shape.gameObject.activeSelf, Is.False);
            Assert.That(Track(factory.Get(id)), Is.SameAs(shape));
        }

        [UnityTest]
        public IEnumerator Objects04_AsyncLoadMakesRequestedLevelCurrent()
        {
            var game = MultipleSceneGame();
            Assert.That(game.SwitchLevel(2), Is.True);
            yield return FinishLoading(game);
            Assert.That(game.CurrentLevel, Is.EqualTo(2));
            Assert.That(game.LevelScene.path, Is.EqualTo(ObjectManagementTestScenes.Second));
        }

        [UnityTest]
        public IEnumerator Objects04_CreatedShapeBelongsToLoadedLevel()
        {
            var game = MultipleSceneGame();
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return FinishLoading(game);
            var shape = Track(game.CreateShape());
            Assert.That(shape.gameObject.scene, Is.EqualTo(game.LevelScene));
        }

        [UnityTest]
        public IEnumerator Objects04_ReloadClearsLevelShapes()
        {
            var game = MultipleSceneGame();
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return FinishLoading(game);
            var shape = Track(game.CreateShape());
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return FinishLoading(game);
            Assert.That(game.Shapes.Count, Is.Zero);
            Assert.That(shape == null || !shape.gameObject.activeSelf, Is.True);
        }

        [UnityTest]
        public IEnumerator Objects04_SavedGameRestoresSavedLevelAndShapes()
        {
            var game = MultipleSceneGame();
            Assert.That(game.SwitchLevel(2), Is.True);
            yield return FinishLoading(game);
            var shape = Track(game.CreateShape());
            SetTransform(shape.transform);
            game.SaveGame();
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return FinishLoading(game);
            Assert.That(game.LoadGame(), Is.True);
            yield return FinishLoading(game);
            TrackAll(game.Shapes);
            Assert.That(game.CurrentLevel, Is.EqualTo(2));
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            AssertTransform(game.Shapes[0].transform);
        }

        [UnityTest]
        public IEnumerator Objects04_ReclaimedShapeSurvivesLevelUnloadInFactoryScene()
        {
            var factory = Factory<L04.ShapeFactory>();
            Set(factory, "recycle", true);
            var game = MultipleSceneGame(factory);
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return FinishLoading(game);
            var shape = Track(game.CreateShape());
            var id = shape.ShapeId;
            game.DestroyShape();
            Assert.That(shape.gameObject.scene, Is.Not.EqualTo(game.LevelScene));
            Assert.That(game.SwitchLevel(2), Is.True);
            yield return FinishLoading(game);
            Assert.That(shape != null, Is.True);
            Assert.That(Track(factory.Get(id)), Is.SameAs(shape));
        }

        [Test]
        public void Objects04_InvalidLevelIsRejectedWithoutStartingLoad()
        {
            var game = MultipleSceneGame();
            Assert.That(game.SwitchLevel(3), Is.False);
            Assert.That(game.IsLoading, Is.False);
            Assert.That(game.CurrentLevel, Is.Zero);
        }

        L04.Game MultipleSceneGame(L04.ShapeFactory factory = null)
        {
            var game = VarietyGame<L04.Game>(factory ?? Factory<L04.ShapeFactory>());
            Set(game, "levelScenes", new[] { ObjectManagementTestScenes.First, ObjectManagementTestScenes.Second });
            return game;
        }

        static IEnumerator FinishLoading(L04.Game game)
        {
            var deadline = Time.realtimeSinceStartup + 10f;
            while (game.IsLoading && Time.realtimeSinceStartup < deadline) yield return null;
            Assert.That(game.IsLoading, Is.False, "シーンの非同期読み込みが完了する必要があります。");
        }

        T VarietyGame<T>(L02.ShapeFactory factory) where T : L02.Game
        {
            var storage = Track(new GameObject("Temporary storage")).AddComponent<L02.PersistentStorage>();
            storage.SavePath = SavePath;
            var game = Track(new GameObject(typeof(T).Name)).AddComponent<T>();
            game.enabled = false;
            Set(game, "shapeFactory", factory);
            Set(game, "storage", storage);
            if (game is L03.Game recycling)
            {
                recycling.CreationSpeed = 0f;
                recycling.DestructionSpeed = 0f;
            }
            return game;
        }

        T Factory<T>() where T : L02.ShapeFactory
        {
            var prefabs = new L02.Shape[2];
            for (int i = 0; i < prefabs.Length; i++)
            {
                var instance = Track(GameObject.CreatePrimitive(i == 0 ? PrimitiveType.Cube : PrimitiveType.Sphere));
                instance.name = "Shape prefab " + i;
                prefabs[i] = instance.AddComponent<L02.Shape>();
            }
            var shader = Shader.Find("Universal Render Pipeline/Lit");
            Assert.That(shader, Is.Not.Null);
            var materials = new[] { Track(new Material(shader)), Track(new Material(shader)) };
            var factory = Track(ScriptableObject.CreateInstance<T>());
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", materials);
            return factory;
        }

        void WriteVersionOne(int shapeId)
        {
            using (var writer = new BinaryWriter(File.Create(SavePath)))
            {
                writer.Write(-1);
                writer.Write(1);
                writer.Write(shapeId);
                writer.Write(0);
                WriteTransform(writer);
                writer.Write(1f);
                writer.Write(1f);
                writer.Write(1f);
                writer.Write(1f);
            }
        }

        L01.Game PersistingGame()
        {
            var prefab = Track(GameObject.CreatePrimitive(PrimitiveType.Cube)).AddComponent<PersistableObject>();
            var storage = Track(new GameObject("Temporary storage")).AddComponent<L01.PersistentStorage>();
            storage.SavePath = SavePath;
            var game = Track(new GameObject("Persisting game")).AddComponent<L01.Game>();
            game.enabled = false;
            Set(game, "prefab", prefab);
            Set(game, "storage", storage);
            return game;
        }

        static void SetTransform(Transform transform)
        {
            transform.localPosition = new Vector3(1.25f, -2.5f, 3.75f);
            transform.localRotation = Quaternion.Euler(17f, 43f, -29f);
            transform.localScale = new Vector3(0.5f, 1.5f, 2.5f);
        }

        static void AssertTransform(Transform transform)
        {
            Assert.That(Vector3.Distance(transform.localPosition, new Vector3(1.25f, -2.5f, 3.75f)), Is.LessThan(0.0001f));
            Assert.That(Quaternion.Angle(transform.localRotation, Quaternion.Euler(17f, 43f, -29f)), Is.LessThan(0.001f));
            Assert.That(Vector3.Distance(transform.localScale, new Vector3(0.5f, 1.5f, 2.5f)), Is.LessThan(0.0001f));
        }

        static void WriteTransform(BinaryWriter writer)
        {
            writer.Write(1.25f);
            writer.Write(-2.5f);
            writer.Write(3.75f);
            var rotation = Quaternion.Euler(17f, 43f, -29f);
            writer.Write(rotation.x);
            writer.Write(rotation.y);
            writer.Write(rotation.z);
            writer.Write(rotation.w);
            writer.Write(0.5f);
            writer.Write(1.5f);
            writer.Write(2.5f);
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource is Component component ? component.gameObject : resource);
            return resource;
        }

        void TrackAll<T>(IReadOnlyList<T> shapes) where T : Component
        {
            foreach (var shape in shapes) Track(shape);
        }

        static void Set(object target, string name, object value)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            Assert.Fail($"Missing field {target.GetType().Name}.{name}");
        }

        static T Get<T>(object target, string name)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly);
                if (field != null) return (T)field.GetValue(target);
            }
            Assert.Fail($"Missing field {target.GetType().Name}.{name}");
            return default;
        }
    }
}
