using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.ExceptionServices;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using L06 = CSharpLearn.ObjectManagement.Lesson06;
using L09 = CSharpLearn.ObjectManagement.Lesson09;
using L10 = CSharpLearn.ObjectManagement.Lesson10;
using L11 = CSharpLearn.ObjectManagement.Lesson11;
using L12 = CSharpLearn.ObjectManagement.Lesson12;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public class ObjectManagementFinalTests
    {
        readonly List<Object> resources = new List<Object>();
        readonly HashSet<Scene> initialScenes = new HashSet<Scene>();
        string temporaryDirectory;
        string SavePath => Path.Combine(temporaryDirectory, "objects-final.save");

        [SetUp]
        public void PrepareTemporaryStorage()
        {
            temporaryDirectory = Path.Combine(Path.GetTempPath(), "csharp-learn-object-management-final", Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(temporaryDirectory);
            initialScenes.Clear();
            for (int i = 0; i < SceneManager.sceneCount; i++) initialScenes.Add(SceneManager.GetSceneAt(i));
        }

        [UnityTearDown]
        public IEnumerator RemoveCreatedResources()
        {
            for (int i = resources.Count - 1; i >= 0; i--)
                if (resources[i]) Object.DestroyImmediate(resources[i]);
            resources.Clear();
            var addedScenes = new List<Scene>();
            for (int i = 0; i < SceneManager.sceneCount; i++)
            {
                Scene scene = SceneManager.GetSceneAt(i);
                if (!initialScenes.Contains(scene)) addedScenes.Add(scene);
            }
            foreach (Scene scene in addedScenes)
                if (scene.IsValid() && scene.isLoaded)
                {
                    AsyncOperation operation = SceneManager.UnloadSceneAsync(scene);
                    if (operation != null) yield return operation;
                }
            Directory.Delete(temporaryDirectory, true);
            yield return null;
        }

        [Test]
        public void Objects09_MovementAndRotationUseTheSuppliedElapsedTime()
        {
            var shape = Shape<L09.Shape>();
            shape.AddBehavior<L09.MovementShapeBehavior>().Velocity = new Vector3(4f, -2f, 0f);
            shape.AddBehavior<L09.RotationShapeBehavior>().AngularVelocity = new Vector3(0f, 90f, 0f);
            shape.GameUpdate(0.5f);
            AssertVector(shape.transform.localPosition, new Vector3(2f, -1f, 0f));
            Assert.That(Quaternion.Angle(shape.transform.localRotation, Quaternion.Euler(0f, 45f, 0f)), Is.LessThan(0.001f));
        }

        [Test]
        public void Objects09_OscillationReturnsToItsStartingPointAfterOnePeriod()
        {
            var shape = Shape<L09.Shape>();
            var oscillation = shape.AddBehavior<L09.OscillationShapeBehavior>();
            oscillation.Offset = Vector3.right * 2f;
            oscillation.Frequency = 1f;
            shape.GameUpdate(0.25f);
            AssertVector(shape.transform.localPosition, Vector3.right * 2f);
            shape.GameUpdate(0.75f);
            AssertVector(shape.transform.localPosition, Vector3.zero);
        }

        [Test]
        public void Objects09_RecyclingReturnsBehaviorsToTheirOwnPool()
        {
            var factory = Factory<L09.ShapeFactory, L09.Shape>();
            var shape = Track(factory.Get(0));
            var movement = shape.AddBehavior<L09.MovementShapeBehavior>();
            movement.Velocity = Vector3.right * 4f;
            shape.Recycle();
            var reused = Track(factory.Get(0));
            Assert.That(reused, Is.SameAs(shape));
            Assert.That(reused.Behaviors, Is.Empty);
            Assert.That(reused.AddBehavior<L09.MovementShapeBehavior>(), Is.SameAs(movement));
        }

        [Test]
        public void Objects09_Version6RestoresBehaviorTypesAndTheirParameters()
        {
            var source = Shape<L09.Shape>();
            source.AddBehavior<L09.MovementShapeBehavior>().Velocity = new Vector3(2f, 3f, -1f);
            source.AddBehavior<L09.RotationShapeBehavior>().AngularVelocity = new Vector3(0f, 70f, 0f);
            source.AddBehavior<L09.OscillationShapeBehavior>().Offset = Vector3.up * 3f;
            source.Behaviors.OfType<L09.OscillationShapeBehavior>().Single().Frequency = 0.5f;
            source.GameUpdate(0.2f);
            var target = Shape<L09.Shape>();
            RoundTrip(source, target, 6);
            source.GameUpdate(0.3f);
            target.GameUpdate(0.3f);
            Assert.That(target.Behaviors.Select(behavior => behavior.BehaviorType),
                Is.EqualTo(source.Behaviors.Select(behavior => behavior.BehaviorType)));
            AssertVector(target.transform.localPosition, source.transform.localPosition);
            Assert.That(Quaternion.Angle(target.transform.localRotation, source.transform.localRotation), Is.LessThan(0.001f));
        }

        [UnityTest]
        public IEnumerator Objects09_LoadsEveryOlderSaveFormatFrom0Through5()
        {
            var factory = Factory<L09.ShapeFactory, L09.Shape>();
            var game = Game<L09.Game>(new[] { factory });
            yield return AssertLegacySaves(game.LoadGame, () => game.IsLoading,
                () => game.Shapes, () => game.Shapes[0].GetColor(0), game.Step);
        }

        [Test]
        public void Objects09_UnknownBehaviorNumbersAreRejectedAsInvalidData()
        {
            foreach (int type in new[] { -1, 3, int.MaxValue })
            {
                var shape = Shape<L09.Shape>();
                using (var reader = Data<L09.GameDataReader>(6, writer =>
                {
                    WriteLegacyTransformAndColors(writer);
                    writer.Write(0f);
                    writer.Write(1);
                    writer.Write(type);
                })) Assert.Throws<InvalidDataException>(() => shape.Load(reader));
            }
        }

        [Test]
        public void Objects10_OrbitKeepsItsRadiusWhileFollowingAMovingParent()
        {
            var parent = Shape<L10.Shape>();
            parent.transform.localPosition = new Vector3(4f, 1f, -3f);
            var satellite = Shape<L10.Shape>();
            satellite.AddBehavior<L10.SatelliteShapeBehavior>().Initialize(satellite, parent, 2f, 0.5f);
            satellite.GameUpdate(0.25f);
            Assert.That(Vector3.Distance(satellite.transform.localPosition, parent.transform.localPosition), Is.EqualTo(2f).Within(0.0001f));
            parent.transform.localPosition += Vector3.right * 3f;
            satellite.GameUpdate(0.25f);
            Assert.That(Vector3.Distance(satellite.transform.localPosition, parent.transform.localPosition), Is.EqualTo(2f).Within(0.0001f));
        }

        [UnityTest]
        public IEnumerator Objects10_SaveThenLoadResolvesAParentStoredAfterItsSatellite()
        {
            var factory = Factory<L10.ShapeFactory, L10.Shape>();
            var game = Game<L10.Game>(new[] { factory });
            game.RegisterFactories();
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            var satellite = Track(factory.Get(0));
            var parent = Track(factory.Get(0));
            parent.transform.localPosition = new Vector3(7f, 2f, 1f);
            satellite.AddBehavior<L10.SatelliteShapeBehavior>().Initialize(satellite, parent, 2f, 0.5f);
            game.Step(0.25f);
            game.SaveGame();
            Assert.That(File.Exists(SavePath), Is.True);
            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            foreach (var shape in game.Shapes) Track(shape);
            Assert.That(game.Shapes.Count, Is.EqualTo(2));
            var restoredBehavior = game.Shapes[0].Behaviors.OfType<L10.SatelliteShapeBehavior>().Single();
            Assert.That(restoredBehavior.FocalShape.IsValid, Is.True);
            Assert.That(restoredBehavior.FocalShape.Shape, Is.SameAs(game.Shapes[1]));
            game.Step(0.25f);
            Assert.That(Vector3.Distance(game.Shapes[0].transform.localPosition, game.Shapes[1].transform.localPosition), Is.EqualTo(2f).Within(0.0001f));
        }

        [Test]
        public void Objects10_ReusedParentInvalidatesItsOldReferenceAndReleasesTheSatellite()
        {
            var factory = Factory<L10.ShapeFactory, L10.Shape>();
            var parent = Track(factory.Get(0));
            var satellite = Track(factory.Get(0));
            var reference = new L10.ShapeInstance(parent);
            satellite.AddBehavior<L10.SatelliteShapeBehavior>().Initialize(satellite, parent, 2f, 0.5f);
            satellite.GameUpdate(0.25f);
            parent.Recycle();
            var reused = Track(factory.Get(0));
            Assert.That(reused, Is.SameAs(parent));
            reused.transform.localPosition = Vector3.one * 100f;
            Assert.That(reference.IsValid, Is.False);
            satellite.GameUpdate(0.25f);
            Assert.That(satellite.Behaviors.OfType<L10.SatelliteShapeBehavior>(), Is.Empty);
            Assert.That(satellite.Behaviors.OfType<L10.MovementShapeBehavior>().Count(), Is.EqualTo(1));
            Assert.That(satellite.transform.localPosition.magnitude, Is.LessThan(10f));
        }

        [Test]
        public void Objects10_MissingParentNumbersAreRejectedAsInvalidData()
        {
            var parent = Shape<L10.Shape>();
            using (var reader = Data<L10.GameDataReader>(6, writer => writer.Write(-2)))
                Assert.Throws<InvalidDataException>(() => L10.ShapeInstanceData.ReadShapeInstance(reader));
            foreach (int index in new[] { 1, int.MaxValue })
            {
                using (var reader = Data<L10.GameDataReader>(6, writer => writer.Write(index)))
                {
                    var reference = L10.ShapeInstanceData.ReadShapeInstance(reader);
                    Assert.Throws<InvalidDataException>(() => reference.Resolve(new[] { parent }));
                }
            }
            var missing = new L10.ShapeInstance(0);
            Assert.Throws<InvalidDataException>(() => missing.Resolve(new L10.Shape[] { null }));
        }

        [UnityTest]
        public IEnumerator Objects10_LoadsEveryOlderSaveFormatFrom0Through5()
        {
            var factory = Factory<L10.ShapeFactory, L10.Shape>();
            var game = Game<L10.Game>(new[] { factory });
            yield return AssertLegacySaves(game.LoadGame, () => game.IsLoading,
                () => game.Shapes, () => game.Shapes[0].GetColor(0), game.Step);
        }

        [Test]
        public void Objects10_CopiedCompositeZonesPreserveSavedIndexValidation()
        {
            AssertCompositeBounds<L09.CompositeSpawnZone, L09.SphereSpawnZone>();
            AssertCompositeBounds<L10.CompositeSpawnZone, L10.SphereSpawnZone>();
            AssertCompositeBounds<L11.CompositeSpawnZone, L11.SphereSpawnZone>();
        }

        void AssertCompositeBounds<TComposite, TChild>()
            where TComposite : Component
            where TChild : Component
        {
            var child = Track(new GameObject("Child Zone")).AddComponent<TChild>();
            var zone = Track(new GameObject("Composite Zone")).AddComponent<TComposite>();
            Type arrayType = zone.GetType().BaseType;
            Array children = Array.CreateInstance(arrayType, 1);
            children.SetValue(child, 0);
            Set(zone, "spawnZones", children);
            foreach (int index in new[] { -1, 1 })
                Assert.Throws<InvalidDataException>(() => LoadFixture(zone, 5, writer => writer.Write(index)));
        }

        [Test]
        public void Objects11_GrowthUsesSmoothstepAndRemovesItselfAtFullSize()
        {
            var shape = Shape<L11.Shape>();
            shape.transform.localScale = new Vector3(2f, 3f, 4f);
            shape.AddBehavior<L11.GrowingShapeBehavior>().Initialize(shape, 2f);
            AssertVector(shape.transform.localScale, Vector3.zero);
            shape.GameUpdate(0.5f);
            AssertVector(shape.transform.localScale, new Vector3(2f, 3f, 4f) * 0.15625f);
            shape.GameUpdate(1.5f);
            AssertVector(shape.transform.localScale, new Vector3(2f, 3f, 4f));
            Assert.That(shape.Behaviors, Is.Empty);
        }

        [Test]
        public void Objects11_LifecycleBeginsShrinkingAfterAdulthoodAndReclaimsAtItsEnd()
        {
            var factory = Factory<L11.ShapeFactory, L11.Shape>();
            var game = Game<L11.Game>(new[] { factory });
            var shape = Track(factory.Get(0));
            shape.AddBehavior<L11.LifecycleShapeBehavior>().Initialize(shape, 0f, 1f, 2f);
            game.Step(1f);
            Assert.That(shape.IsMarkedAsDying, Is.True);
            Assert.That(game.DyingShapeCount, Is.EqualTo(1));
            game.Step(1f);
            AssertVector(shape.transform.localScale, Vector3.one * 0.5f);
            game.Step(1f);
            Assert.That(game.Shapes, Is.Empty);
            Assert.That(shape.gameObject.activeSelf, Is.False);
        }

        [Test]
        public void Objects11_DeferredDeathsDoNotSkipTheFollowingShapeUpdate()
        {
            var factory = Factory<L11.ShapeFactory, L11.Shape>();
            var game = Game<L11.Game>(new[] { factory });
            var dying = Track(factory.Get(0));
            var moving = Track(factory.Get(0));
            dying.AddBehavior<L11.DyingShapeBehavior>().Initialize(dying, 0.1f);
            moving.AddBehavior<L11.MovementShapeBehavior>().Velocity = Vector3.right * 3f;
            game.Step(0.25f);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            Assert.That(game.Shapes[0], Is.SameAs(moving));
            Assert.That(moving.SaveIndex, Is.EqualTo(0));
            AssertVector(moving.transform.localPosition, Vector3.right * 0.75f);
        }

        [Test]
        public void Objects11_Version6RestoresAgeAndRemainingLifecycleTimes()
        {
            var factory = Factory<L11.ShapeFactory, L11.Shape>();
            Game<L11.Game>(new[] { factory });
            var source = Track(factory.Get(0));
            source.transform.localScale = Vector3.one * 2f;
            source.AddBehavior<L11.LifecycleShapeBehavior>().Initialize(source, 2f, 3f, 1f);
            source.GameUpdate(0.5f);
            var target = Track(factory.Get(0));
            RoundTrip(source, target, 6);
            Assert.That(target.Age, Is.EqualTo(0.5f).Within(0.0001f));
            target.GameUpdate(0.5f);
            AssertVector(target.transform.localScale, Vector3.one);
            Assert.That(target.Behaviors.OfType<L11.LifecycleShapeBehavior>().Count(), Is.EqualTo(1));

            var dyingSource = Track(factory.Get(0));
            dyingSource.GameUpdate(1.25f);
            dyingSource.AddBehavior<L11.DyingShapeBehavior>().Initialize(dyingSource, 2f);
            dyingSource.GameUpdate(0.5f);
            var dyingTarget = Track(factory.Get(0));
            RoundTrip(dyingSource, dyingTarget, 6);
            dyingTarget.GameUpdate(0.5f);
            AssertVector(dyingTarget.transform.localScale, Vector3.one * 0.5f);
        }

        [UnityTest]
        public IEnumerator Objects11_LoadsEveryOlderSaveFormatFrom0Through5()
        {
            var factory = Factory<L11.ShapeFactory, L11.Shape>();
            var game = Game<L11.Game>(new[] { factory });
            yield return AssertLegacySaves(game.LoadGame, () => game.IsLoading,
                () => game.Shapes, () => game.Shapes[0].GetColor(0), game.Step);
        }

        [Test]
        public void Objects11_MarkingTheSameShapeTwiceKeepsOneDyingEntry()
        {
            var factory = Factory<L11.ShapeFactory, L11.Shape>();
            var game = Game<L11.Game>(new[] { factory });
            var shape = Track(factory.Get(0));
            game.MarkAsDying(shape);
            game.MarkAsDying(shape);
            Assert.That(game.DyingShapeCount, Is.EqualTo(1));
            Assert.That(shape.IsMarkedAsDying, Is.True);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
        }

        [UnityTest]
        public IEnumerator Objects12_KillZoneUsesPhysicsEntryToBeginShrinkingOnlyOnce()
        {
            var factory = Factory<L12.ShapeFactory, L12.Shape>();
            var game = Game<L12.Game>(new[] { factory });
            var shape = Track(factory.Get(0));
            shape.transform.position = Vector3.right * 5f;
            GameObject host = TriggerHost();
            var zone = host.AddComponent<L12.KillZone>();
            Set(zone, "dyingDuration", 2f);
            yield return new WaitForFixedUpdate();
            Assert.That(shape.IsMarkedAsDying, Is.False);
            shape.transform.position = Vector3.zero;
            Physics.SyncTransforms();
            yield return new WaitForFixedUpdate();
            yield return new WaitForFixedUpdate();
            Assert.That(shape.IsMarkedAsDying, Is.True);
            shape.transform.position = Vector3.right * 5f;
            Physics.SyncTransforms();
            yield return new WaitForFixedUpdate();
            shape.transform.position = Vector3.zero;
            Physics.SyncTransforms();
            yield return new WaitForFixedUpdate();
            Assert.That(shape.Behaviors.OfType<L12.DyingShapeBehavior>().Count(), Is.EqualTo(1));
            Assert.That(game.DyingShapeCount, Is.EqualTo(1));
        }

        [UnityTest]
        public IEnumerator Objects12_LifeZoneKillsOnlyAfterTheShapeLeaves()
        {
            var factory = Factory<L12.ShapeFactory, L12.Shape>();
            var game = Game<L12.Game>(new[] { factory });
            var shape = Track(factory.Get(0));
            shape.transform.position = Vector3.zero;
            TriggerHost().AddComponent<L12.LifeZone>();
            yield return new WaitForFixedUpdate();
            yield return new WaitForFixedUpdate();
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            shape.transform.position = Vector3.right * 5f;
            Physics.SyncTransforms();
            yield return new WaitForFixedUpdate();
            yield return new WaitForFixedUpdate();
            Assert.That(game.Shapes, Is.Empty);
            Assert.That(shape.gameObject.activeSelf, Is.False);
        }

        [Test]
        public void Objects12_AutomaticSpawnProgressContinuesFromItsSavedFraction()
        {
            var factory = Factory<L12.ShapeFactory, L12.Shape>();
            var game = Game<L12.Game>(new[] { factory });
            var source = Track(new GameObject("Source Zone")).AddComponent<L12.SphereSpawnZone>();
            source.transform.position = new Vector3(3f, 4f, -2f);
            source.transform.localScale = Vector3.one * 0.5f;
            source.gameObject.layer = 8;
            Set(source, "spawnSpeed", 2f);
            Set(source, "spawnConfig", new L12.SpawnZone.SpawnConfiguration
            {
                factories = new[] { factory },
                scale = new L12.FloatRange { min = 1f, max = 1f },
                uniformColor = true
            });
            var sourceLevel = Track(new GameObject("Source Level")).AddComponent<L12.GameLevel>();
            Set(sourceLevel, "levelObjects", new L12.GameLevelObject[] { source });
            game.Step(0.3f);
            Assert.That(game.Shapes, Is.Empty);
            var target = Track(new GameObject("Restored Zone")).AddComponent<L12.SphereSpawnZone>();
            target.gameObject.layer = 8;
            Set(target, "spawnSpeed", 2f);
            Set(target, "spawnConfig", Get<L12.SpawnZone.SpawnConfiguration>(source, "spawnConfig"));
            var targetLevel = Track(new GameObject("Restored Level")).AddComponent<L12.GameLevel>();
            Set(targetLevel, "levelObjects", new L12.GameLevelObject[] { target });
            RoundTrip(sourceLevel, targetLevel, 7);
            AssertVector(target.transform.localPosition, source.transform.localPosition);
            AssertVector(target.transform.localScale, source.transform.localScale);
            game.Step(0.21f);
            foreach (var shape in game.Shapes) Track(shape);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            Assert.That(game.Shapes[0].gameObject.layer, Is.EqualTo(8));
            var restoredShape = Shape<L12.Shape>();
            restoredShape.gameObject.layer = 9;
            RoundTrip(game.Shapes[0], restoredShape, 7);
            Assert.That(restoredShape.gameObject.layer, Is.EqualTo(8));
            game.Step(0.1f);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
        }

        [Test]
        public void Objects12_Version7RestoresCompositeProgressAndSequentialSelection()
        {
            var first = Track(new GameObject("First Zone")).AddComponent<L12.SphereSpawnZone>();
            first.transform.position = Vector3.left * 10f;
            first.transform.localScale = Vector3.zero;
            var second = Track(new GameObject("Second Zone")).AddComponent<L12.SphereSpawnZone>();
            second.transform.position = Vector3.right * 10f;
            second.transform.localScale = Vector3.zero;
            var source = Track(new GameObject("Composite Source")).AddComponent<L12.CompositeSpawnZone>();
            var target = Track(new GameObject("Composite Restored")).AddComponent<L12.CompositeSpawnZone>();
            foreach (var zone in new[] { source, target })
            {
                Set(zone, "spawnZones", new L12.SpawnZone[] { first, second });
                Set(zone, "sequential", true);
            }
            AssertVector(source.SpawnPoint, Vector3.left * 10f);
            Set(source, "spawnProgress", 0.65f);
            RoundTrip(source, target, 7);
            Assert.That(Get<float>(target, "spawnProgress"), Is.EqualTo(0.65f).Within(0.0001f));
            AssertVector(target.SpawnPoint, Vector3.right * 10f);
        }

        [UnityTest]
        public IEnumerator Objects12_LoadsEveryOlderSaveFormatFrom0Through5()
        {
            var factory = Factory<L12.ShapeFactory, L12.Shape>();
            var game = Game<L12.Game>(new[] { factory });
            yield return AssertLegacySaves(game.LoadGame, () => game.IsLoading,
                () => game.Shapes, () => game.Shapes[0].GetColor(0), game.Step);
        }

        [Test]
        public void Objects12_LegacyZoneSavesStayAlignedAndRejectInvalidZoneNumbers()
        {
            var child = Track(new GameObject("Child Zone")).AddComponent<L12.SphereSpawnZone>();
            foreach (int version in new[] { 5, 6 })
                using (var reader = Data<L12.GameDataReader>(version, writer =>
                {
                    writer.Write(new Vector3(3f, -2f, 1f));
                    writer.Write(Quaternion.identity);
                    writer.Write(Vector3.one * 0.75f);
                    writer.Write(123);
                }))
                {
                    child.Load(reader);
                    AssertVector(child.transform.localPosition, new Vector3(3f, -2f, 1f));
                    AssertVector(child.transform.localScale, Vector3.one * 0.75f);
                    Assert.That(child.SpawnProgress, Is.EqualTo(0f));
                    Assert.That(reader.ReadInt(), Is.EqualTo(123));
                }
            var zone = Track(new GameObject("Composite Zone")).AddComponent<L12.CompositeSpawnZone>();
            Set(zone, "spawnZones", new L12.SpawnZone[] { child });
            Set(zone, "spawnProgress", 0.9f);
            using (var reader = Data<L12.GameDataReader>(5, writer => writer.Write(0))) zone.Load(reader);
            Assert.That(Get<float>(zone, "spawnProgress"), Is.EqualTo(0f));
            foreach (int index in new[] { -1, 1 })
                using (var reader = Data<L12.GameDataReader>(7, writer => { writer.Write(0.2f); writer.Write(index); }))
                    Assert.Throws<InvalidDataException>(() => zone.Load(reader));
            using (var reader = Data<L12.GameDataReader>(7, writer => writer.Write(float.NaN)))
                Assert.Throws<InvalidDataException>(() => zone.Load(reader));
            foreach (int layer in new[] { -1, 32 })
            {
                var shape = Shape<L12.Shape>();
                using (var reader = Data<L12.GameDataReader>(7, writer =>
                {
                    WriteLegacyTransformAndColors(writer);
                    writer.Write(0f);
                    writer.Write(0);
                    writer.Write(layer);
                })) Assert.Throws<InvalidDataException>(() => shape.Load(reader));
            }
        }

        GameObject TriggerHost()
        {
            GameObject host = Track(new GameObject("Trigger Zone"));
            var collider = host.AddComponent<BoxCollider>();
            collider.isTrigger = true;
            collider.size = Vector3.one * 2f;
            var body = host.AddComponent<Rigidbody>();
            body.isKinematic = true;
            body.useGravity = false;
            return host;
        }

        TShape Shape<TShape>() where TShape : Component
        {
            GameObject host = Track(GameObject.CreatePrimitive(PrimitiveType.Sphere));
            TShape shape = host.AddComponent<TShape>();
            Set(shape, "meshRenderers", new[] { host.GetComponent<MeshRenderer>() });
            return shape;
        }

        TFactory Factory<TFactory, TShape>()
            where TFactory : ScriptableObject
            where TShape : Component
        {
            TShape prefab = Shape<TShape>();
            prefab.gameObject.SetActive(false);
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            Assert.That(shader, Is.Not.Null);
            TFactory factory = Track(ScriptableObject.CreateInstance<TFactory>());
            Set(factory, "prefabs", new[] { prefab });
            Set(factory, "materials", new[] { Track(new Material(shader)) });
            Set(factory, "recycle", true);
            return factory;
        }

        TGame Game<TGame>(object factories) where TGame : Behaviour
        {
            TGame game = Track(new GameObject("Test Game")).AddComponent<TGame>();
            game.enabled = false;
            Type storageType = game.GetType().GetField("storage", BindingFlags.Instance | BindingFlags.NonPublic).FieldType;
            Component storage = Track(new GameObject("Temporary Storage")).AddComponent(storageType);
            storageType.GetProperty("SavePath").SetValue(storage, SavePath);
            Set(game, "shapeFactories", factories);
            Set(game, "storage", storage);
            Set(game, "levelScenes", new[] { ObjectManagementTestScenes.First });
            return game;
        }

        static void RoundTrip(Component source, Component target, int version)
        {
            using (var stream = new MemoryStream())
            {
                using (var writer = new BinaryWriter(stream, System.Text.Encoding.UTF8, true))
                {
                    MethodInfo save = source.GetType().GetMethod("Save");
                    object dataWriter = Activator.CreateInstance(save.GetParameters()[0].ParameterType, writer);
                    Invoke(save, source, dataWriter);
                }
                stream.Position = 0;
                MethodInfo load = target.GetType().GetMethod("Load");
                using (var reader = (IDisposable)Activator.CreateInstance(
                    load.GetParameters()[0].ParameterType, new BinaryReader(stream), version))
                {
                    Invoke(load, target, reader);
                    Assert.That(stream.Position, Is.EqualTo(stream.Length), "保存した項目を最後まで読み取ります。");
                }
            }
        }

        static TReader Data<TReader>(int version, Action<L06.GameDataWriter> write) where TReader : IDisposable
        {
            var stream = new MemoryStream();
            using (var writer = new BinaryWriter(stream, System.Text.Encoding.UTF8, true))
                write(new L06.GameDataWriter(writer));
            stream.Position = 0;
            return (TReader)Activator.CreateInstance(typeof(TReader), new BinaryReader(stream), version);
        }

        static void LoadFixture(Component target, int version, Action<L06.GameDataWriter> write)
        {
            using (var stream = new MemoryStream())
            {
                using (var binary = new BinaryWriter(stream, System.Text.Encoding.UTF8, true))
                    write(new L06.GameDataWriter(binary));
                stream.Position = 0;
                MethodInfo load = target.GetType().GetMethod("Load");
                using (var reader = (IDisposable)Activator.CreateInstance(
                    load.GetParameters()[0].ParameterType, new BinaryReader(stream), version))
                    Invoke(load, target, reader);
            }
        }

        static void Invoke(MethodInfo method, object target, object argument)
        {
            try
            {
                method.Invoke(target, new[] { argument });
            }
            catch (TargetInvocationException error) when (error.InnerException != null)
            {
                ExceptionDispatchInfo.Capture(error.InnerException).Throw();
                throw;
            }
        }

        IEnumerator AssertLegacySaves(Func<bool> load, Func<bool> isLoading,
            Func<IReadOnlyList<Component>> shapes, Func<Color> color, Action<float> step)
        {
            int buildIndex = SceneUtility.GetBuildIndexByScenePath(ObjectManagementTestScenes.First);
            Assert.That(buildIndex, Is.GreaterThanOrEqualTo(0));
            for (int version = 0; version <= 5; version++)
            {
                using (var binary = new BinaryWriter(File.Create(SavePath)))
                {
                    var writer = new L06.GameDataWriter(binary);
                    if (version > 0) writer.Write(-version);
                    writer.Write(1);
                    if (version >= 3)
                    {
                        writer.Write(UnityEngine.Random.state);
                        writer.Write(0f); writer.Write(0f); writer.Write(0f); writer.Write(0f);
                    }
                    if (version >= 2) writer.Write(buildIndex);
                    if (version >= 3) writer.Write(0);
                    if (version >= 5) writer.Write(0);
                    if (version > 0) { writer.Write(0); writer.Write(0); }
                    WriteLegacyShape(writer, version);
                }
                Assert.That(load(), Is.True, $"保存の版 {version} を開きます。");
                yield return WaitUntilLoaded(isLoading);
                Assert.That(shapes().Count, Is.EqualTo(1), $"保存の版 {version} の形が1つ復元されます。");
                Component shape = Track(shapes()[0]);
                AssertLegacyShape(shape, color(), version);
                step(0.5f);
                AssertVector(shape.transform.localPosition, new Vector3(version >= 4 ? 4f : 3f, -2f, 1f));
            }
        }

        static void WriteLegacyShape(L06.GameDataWriter writer, int version)
        {
            writer.Write(new Vector3(3f, -2f, 1f));
            writer.Write(Quaternion.identity);
            writer.Write(Vector3.one * 0.75f);
            if (version >= 5) writer.Write(1);
            if (version > 0) writer.Write(Color.cyan);
            if (version >= 4)
            {
                writer.Write(new Vector3(0f, 90f, 0f));
                writer.Write(new Vector3(2f, 0f, 0f));
            }
        }

        static void WriteLegacyTransformAndColors(L06.GameDataWriter writer)
        {
            writer.Write(Vector3.zero);
            writer.Write(Quaternion.identity);
            writer.Write(Vector3.one);
            writer.Write(1);
            writer.Write(Color.white);
        }

        static void AssertLegacyShape(Component shape, Color color, int version)
        {
            AssertVector(shape.transform.localPosition, new Vector3(3f, -2f, 1f));
            AssertVector(shape.transform.localScale, Vector3.one * 0.75f);
            Assert.That(color, Is.EqualTo(version > 0 ? Color.cyan : Color.white));
        }

        static IEnumerator WaitUntilLoaded(Func<bool> isLoading)
        {
            float deadline = Time.realtimeSinceStartup + 10f;
            while (isLoading() && Time.realtimeSinceStartup < deadline) yield return null;
            Assert.That(isLoading(), Is.False, "シーンの非同期読み込みが完了します。");
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource is Component component ? component.gameObject : resource);
            return resource;
        }

        static void AssertVector(Vector3 actual, Vector3 expected)
        {
            Assert.That(Vector3.Distance(actual, expected), Is.LessThan(0.0001f));
        }

        static void Set(object target, string name, object value)
        {
            for (Type type = target.GetType(); type != null; type = type.BaseType)
            {
                FieldInfo field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            Assert.Fail($"Missing field {target.GetType().Name}.{name}");
        }

        static T Get<T>(object target, string name)
        {
            for (Type type = target.GetType(); type != null; type = type.BaseType)
            {
                FieldInfo field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly);
                if (field != null) return (T)field.GetValue(target);
            }
            Assert.Fail($"Missing field {target.GetType().Name}.{name}");
            return default;
        }
    }
}

