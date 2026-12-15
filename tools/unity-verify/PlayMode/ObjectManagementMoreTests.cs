using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;
using L02 = CSharpLearn.ObjectManagement.Lesson02;
using L04 = CSharpLearn.ObjectManagement.Lesson04;
using L05 = CSharpLearn.ObjectManagement.Lesson05;
using L06 = CSharpLearn.ObjectManagement.Lesson06;
using L07 = CSharpLearn.ObjectManagement.Lesson07;
using L08 = CSharpLearn.ObjectManagement.Lesson08;
using Object = UnityEngine.Object;
using Random = UnityEngine.Random;

namespace UnityVerify
{
    public class ObjectManagementMoreInputTests : InputTestFixture
    {
        [Test]
        public void Objects05_06_KeyboardAndGamepadProvideLevel3And4Commands()
        {
            var keyboard = InputSystem.AddDevice<Keyboard>();
            var gamepad = InputSystem.AddDevice<Gamepad>();
            AssertCommand(keyboard.digit3Key, () => L05.ObjectInput.RequestedLevel == 3);
            AssertCommand(gamepad.leftShoulder, () => L05.ObjectInput.RequestedLevel == 3);
            AssertCommand(keyboard.digit4Key, () => L06.ObjectInput.RequestedLevel == 4);
            AssertCommand(gamepad.startButton, () => L06.ObjectInput.RequestedLevel == 4);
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

    public class ObjectManagementMoreTests
    {
        readonly List<Object> resources = new List<Object>();
        readonly HashSet<Scene> initialScenes = new HashSet<Scene>();
        string temporaryDirectory;

        string SavePath => Path.Combine(temporaryDirectory, "objects-more.save");

        [SetUp]
        public void PrepareTemporaryStorage()
        {
            temporaryDirectory = Path.Combine(Path.GetTempPath(), "csharp-learn-object-management-more", Guid.NewGuid().ToString("N"));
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

        // --- Lesson 05: Spawn Zones ---

        [Test]
        public void Objects05_SphereSpawnZoneRespectsTransformAndSurfaceOnly()
        {
            Random.InitState(105);
            var host = Track(new GameObject("Sphere Zone"));
            host.transform.position = new Vector3(3f, -2f, 4f);
            host.transform.localScale = Vector3.one * 2f;
            var zone = host.AddComponent<L05.SphereSpawnZone>();
            Set(zone, "surfaceOnly", true);

            for (int i = 0; i < 30; i++)
            {
                float distance = Vector3.Distance(zone.SpawnPoint, host.transform.position);
                Assert.That(distance, Is.EqualTo(2f).Within(0.01f));
            }

            Set(zone, "surfaceOnly", false);
            bool foundInterior = false;
            for (int i = 0; i < 30; i++)
            {
                float distance = Vector3.Distance(zone.SpawnPoint, host.transform.position);
                Assert.That(distance, Is.LessThanOrEqualTo(2.01f));
                if (distance < 1.9f) foundInterior = true;
            }
            Assert.That(foundInterior, Is.True);
        }

        [Test]
        public void Objects05_CubeSpawnZoneSurfaceOnlyLiesOnUnitFaces()
        {
            Random.InitState(205);
            var host = Track(new GameObject("Cube Zone"));
            host.transform.position = new Vector3(1f, 2f, 3f);
            host.transform.localScale = new Vector3(4f, 2f, 6f);
            var zone = host.AddComponent<L05.CubeSpawnZone>();
            Set(zone, "surfaceOnly", true);

            for (int i = 0; i < 40; i++)
            {
                Vector3 local = host.transform.InverseTransformPoint(zone.SpawnPoint);
                Assert.That(Mathf.Abs(local.x), Is.LessThanOrEqualTo(0.501f));
                Assert.That(Mathf.Abs(local.y), Is.LessThanOrEqualTo(0.501f));
                Assert.That(Mathf.Abs(local.z), Is.LessThanOrEqualTo(0.501f));
                bool onFace = Mathf.Abs(Mathf.Abs(local.x) - 0.5f) < 0.001f
                    || Mathf.Abs(Mathf.Abs(local.y) - 0.5f) < 0.001f
                    || Mathf.Abs(Mathf.Abs(local.z) - 0.5f) < 0.001f;
                Assert.That(onFace, Is.True);
            }
        }

        [Test]
        public void Objects05_CompositeSpawnZoneProducesPointsFromChildZones()
        {
            Random.InitState(305);
            var left = Track(new GameObject("Left"));
            left.transform.position = new Vector3(-10f, 0f, 0f);
            left.transform.localScale = Vector3.one * 0.5f;
            var leftZone = left.AddComponent<L05.SphereSpawnZone>();

            var right = Track(new GameObject("Right"));
            right.transform.position = new Vector3(10f, 0f, 0f);
            right.transform.localScale = Vector3.one * 0.5f;
            var rightZone = right.AddComponent<L05.SphereSpawnZone>();

            var composite = Track(new GameObject("Composite")).AddComponent<L05.CompositeSpawnZone>();
            Set(composite, "spawnZones", new L05.SpawnZone[] { leftZone, rightZone });

            int leftHits = 0, rightHits = 0;
            for (int i = 0; i < 40; i++)
            {
                Vector3 p = composite.SpawnPoint;
                if (Vector3.Distance(p, left.transform.position) <= 0.51f) leftHits++;
                else if (Vector3.Distance(p, right.transform.position) <= 0.51f) rightHits++;
                else Assert.Fail($"Point {p} was outside both child zones.");
            }
            Assert.That(leftHits, Is.GreaterThan(0));
            Assert.That(rightHits, Is.GreaterThan(0));
        }

        [Test]
        public void Objects08_CompositeRejectsSavedSequentialIndexOutsideItsZones()
        {
            var first = Track(new GameObject("First")).AddComponent<L08.SphereSpawnZone>();
            var second = Track(new GameObject("Second")).AddComponent<L08.SphereSpawnZone>();
            var composite = Track(new GameObject("Composite")).AddComponent<L08.CompositeSpawnZone>();
            Set(composite, "spawnZones", new L08.SpawnZone[] { first, second });
            Set(composite, "sequential", true);

            composite.Load(ReaderWithInt(1));
            Assert.That(composite.NextSequentialIndex, Is.EqualTo(1));

            Assert.Throws<InvalidDataException>(() => composite.Load(ReaderWithInt(2)));
            Assert.Throws<InvalidDataException>(() => composite.Load(ReaderWithInt(-1)));
            Assert.That(composite.NextSequentialIndex, Is.EqualTo(1));
        }

        static L06.GameDataReader ReaderWithInt(int value)
        {
            var stream = new MemoryStream();
            using (var writer = new BinaryWriter(stream, System.Text.Encoding.UTF8, true)) writer.Write(value);
            stream.Position = 0;
            return new L06.GameDataReader(new BinaryReader(stream), 5);
        }

        [UnityTest]
        public IEnumerator Objects05_LoadedLevelConnectsItsSpawnZoneToGame()
        {
            var game = Lesson05Game(new[] { ObjectManagementTestScenes.ZoneLevel });
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            yield return null; // Allow GameLevel.Start() to register SpawnZoneOfLevel.
            Assert.That(game.SpawnZoneOfLevel, Is.Not.Null);
            var shape = Track(game.CreateShape());
            float distance = Vector3.Distance(shape.transform.localPosition, new Vector3(10f, 0f, 0f));
            Assert.That(distance, Is.EqualTo(2f).Within(0.01f));
        }

        [UnityTest]
        public IEnumerator Objects05_ThirdLevelCanBeSelectedAndSaved()
        {
            var game = Lesson05Game(new[]
            {
                ObjectManagementTestScenes.First,
                ObjectManagementTestScenes.Second,
                ObjectManagementTestScenes.ZoneLevel
            });
            Assert.That(game.SwitchLevel(3), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            yield return null;
            Track(game.CreateShape());
            game.SaveGame();

            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            Assert.That(game.CurrentLevel, Is.EqualTo(1));

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);
            Assert.That(game.CurrentLevel, Is.EqualTo(3));
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
        }

        // --- Lesson 06: More Game State ---

        [UnityTest]
        public IEnumerator Objects06_SaveAndLoadRestoresRandomStateForReproducibleSpawns()
        {
            var game = Lesson06Game(new[] { ObjectManagementTestScenes.StateLevel });
            Set(game, "reseedOnLoad", false);
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            Track(game.CreateShape());
            game.SaveGame();

            string savedRandomState = JsonUtility.ToJson(Random.state);
            var spawnFrame = Object.FindAnyObjectByType<L06.RotatingObject>().transform;
            var firstRun = new List<(Vector3 pos, int id, Color color)>();
            for (int i = 0; i < 3; i++)
            {
                var shape = Track(game.CreateShape());
                firstRun.Add((spawnFrame.InverseTransformPoint(shape.transform.position), shape.ShapeId, shape.Color));
            }

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            Assert.That(JsonUtility.ToJson(Random.state), Is.EqualTo(savedRandomState),
                "Loading must restore the exact random state before creating another shape.");

            var loadedRotator = Object.FindAnyObjectByType<L06.RotatingObject>();
            // Scene loading yields across frames while this fixture keeps rotating.
            // Compare the generated points in its local frame, not at different world angles.
            // Deliberately advance it so this check cannot depend on how many fixed steps elapsed.
            loadedRotator.Step(0.37f);
            spawnFrame = loadedRotator.transform;

            for (int i = 0; i < 3; i++)
            {
                var shape = Track(game.CreateShape());
                Vector3 point = spawnFrame.InverseTransformPoint(shape.transform.position);
                Assert.That(Vector3.Distance(point, firstRun[i].pos), Is.LessThan(0.0001f));
                Assert.That(shape.ShapeId, Is.EqualTo(firstRun[i].id));
                Assert.That(shape.Color, Is.EqualTo(firstRun[i].color));
            }
        }

        [UnityTest]
        public IEnumerator Objects06_ReseedOnLoadProducesDifferentSpawnsAfterLoad()
        {
            var game = Lesson06Game(new[] { ObjectManagementTestScenes.StateLevel });
            Set(game, "reseedOnLoad", true);
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            game.SaveGame();

            var firstRun = new Vector3[3];
            for (int i = 0; i < 3; i++) firstRun[i] = Track(game.CreateShape()).transform.localPosition;

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);

            bool anyDifferent = false;
            for (int i = 0; i < 3; i++)
            {
                Vector3 pos = Track(game.CreateShape()).transform.localPosition;
                if (Vector3.Distance(pos, firstRun[i]) > 0.001f) anyDifferent = true;
            }
            Assert.That(anyDifferent, Is.True);
        }

        [UnityTest]
        public IEnumerator Objects06_SequentialCompositeZoneAndRotatingObjectStateArePersisted()
        {
            var game = Lesson06Game(new[] { ObjectManagementTestScenes.StateLevel });
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);

            var rotator = Object.FindAnyObjectByType<L06.RotatingObject>();
            var composite = Object.FindAnyObjectByType<L06.CompositeSpawnZone>();
            rotator.enabled = false;
            rotator.Step(0.5f); // 45 degrees around Y
            Quaternion expectedRotation = rotator.transform.localRotation;
            Track(game.CreateShape()); // Advances nextSequentialIndex 0 -> 1
            Assert.That(composite.NextSequentialIndex, Is.EqualTo(1));

            game.SaveGame();
            rotator.Step(1f);
            Track(game.CreateShape()); // Advances 1 -> 0

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);

            var loadedRotator = Object.FindAnyObjectByType<L06.RotatingObject>();
            var loadedComposite = Object.FindAnyObjectByType<L06.CompositeSpawnZone>();
            Assert.That(Quaternion.Angle(loadedRotator.transform.localRotation, expectedRotation), Is.LessThan(2f));
            Assert.That(loadedComposite.NextSequentialIndex, Is.EqualTo(1));
        }

        [UnityTest]
        public IEnumerator Objects06_SaveAndLoadRestoresSpeedsProgressAndSliders()
        {
            var game = Lesson06Game(new[] { ObjectManagementTestScenes.First });
            var creationSlider = Track(new GameObject("Creation Slider")).AddComponent<Slider>();
            creationSlider.maxValue = 10f;
            var destructionSlider = Track(new GameObject("Destruction Slider")).AddComponent<Slider>();
            destructionSlider.maxValue = 10f;
            Set(game, "creationSpeedSlider", creationSlider);
            Set(game, "destructionSpeedSlider", destructionSlider);

            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            game.CreationSpeed = 4f;
            game.DestructionSpeed = 2f;
            game.Step(0.1f); // progress: 0.4 and 0.2
            game.SaveGame();

            game.BeginNewGame();
            Assert.That(game.CreationSpeed, Is.Zero);
            Assert.That(creationSlider.value, Is.Zero);
            Assert.That(destructionSlider.value, Is.Zero);

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            Assert.That(game.CreationSpeed, Is.EqualTo(4f).Within(0.0001f));
            Assert.That(game.DestructionSpeed, Is.EqualTo(2f).Within(0.0001f));
            Assert.That(game.CreationProgress, Is.EqualTo(0.4f).Within(0.0001f));
            Assert.That(game.DestructionProgress, Is.EqualTo(0.2f).Within(0.0001f));
            Assert.That(creationSlider.value, Is.EqualTo(4f).Within(0.0001f));
            Assert.That(destructionSlider.value, Is.EqualTo(2f).Within(0.0001f));
        }

        [UnityTest]
        public IEnumerator Objects06_RestartLevelResetsRotatingObjectAndSequentialIndex()
        {
            var game = Lesson06Game(new[] { ObjectManagementTestScenes.StateLevel });
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);

            var rotator = Object.FindAnyObjectByType<L06.RotatingObject>();
            var composite = Object.FindAnyObjectByType<L06.CompositeSpawnZone>();
            rotator.Step(1f);
            Track(game.CreateShape());
            Assert.That(composite.NextSequentialIndex, Is.EqualTo(1));

            Assert.That(game.RestartLevel(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            var resetRotator = Object.FindAnyObjectByType<L06.RotatingObject>();
            var resetComposite = Object.FindAnyObjectByType<L06.CompositeSpawnZone>();
            Assert.That(Quaternion.Angle(resetRotator.transform.localRotation, Quaternion.identity), Is.LessThan(5f));
            Assert.That(resetComposite.NextSequentialIndex, Is.Zero);
            Assert.That(game.Shapes.Count, Is.Zero);
        }

        [UnityTest]
        public IEnumerator Objects06_LoadsOlderVersion2SaveFileWithoutLevelData()
        {
            var game = Lesson06Game(new[] { ObjectManagementTestScenes.First });
            int buildIndex = SceneUtility.GetBuildIndexByScenePath(ObjectManagementTestScenes.First);
            Assert.That(buildIndex, Is.GreaterThanOrEqualTo(0));
            var expectedColor = new Color(0.2f, 0.7f, 0.4f, 1f);
            using (var writer = new BinaryWriter(File.Create(SavePath)))
            {
                writer.Write(-2);
                writer.Write(1);
                writer.Write(buildIndex);
                writer.Write(1); // shapeId
                writer.Write(1); // materialId
                WriteTransform(writer);
                WriteColor(writer, expectedColor);
            }

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);
            Assert.That(game.CurrentLevel, Is.EqualTo(1));
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            Assert.That(game.Shapes[0].ShapeId, Is.EqualTo(1));
            Assert.That(game.Shapes[0].MaterialId, Is.EqualTo(1));
            Assert.That(game.Shapes[0].Color, Is.EqualTo(expectedColor));
            AssertTransform(game.Shapes[0].transform);
        }

        // --- Lesson 07: Configuring Shapes ---

        [UnityTest]
        public IEnumerator Objects07_CentralizedGameUpdateRotatesAndMovesAllShapes()
        {
            var game = Lesson07Game(new[] { ObjectManagementTestScenes.First });
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);

            var shape = Track(game.CreateShape());
            shape.transform.localPosition = Vector3.zero;
            shape.transform.localRotation = Quaternion.identity;
            shape.AngularVelocity = new Vector3(0f, 90f, 0f);
            shape.Velocity = new Vector3(2f, 0f, -4f);

            game.Step(0.5f);
            Assert.That(Vector3.Distance(shape.transform.localPosition, new Vector3(1f, 0f, -2f)), Is.LessThan(0.001f));
            Assert.That(Quaternion.Angle(shape.transform.localRotation, Quaternion.Euler(0f, 45f, 0f)), Is.LessThan(0.01f));
        }

        [UnityTest]
        public IEnumerator Objects07_SpawnConfigurationAppliesDirectionSpeedScaleAndColor()
        {
            var game = Lesson07Game(new[] { ObjectManagementTestScenes.ConfigLevel });
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);

            var shape = Track(game.CreateShape());
            Assert.That(Vector3.Distance(shape.Velocity, new Vector3(0f, 2f, 0f)), Is.LessThan(0.001f));
            Assert.That(shape.AngularVelocity.magnitude, Is.EqualTo(45f).Within(0.01f));
            Assert.That(Vector3.Distance(shape.transform.localScale, Vector3.one * 0.5f), Is.LessThan(0.001f));
            Color.RGBToHSV(shape.Color, out float h, out float s, out float v);
            Assert.That(h, Is.EqualTo(0.5f).Within(0.01f));
            Assert.That(s, Is.EqualTo(1f).Within(0.01f));
            Assert.That(v, Is.EqualTo(1f).Within(0.01f));
        }

        [Test]
        public void Objects07_OutwardMovementPointsAwayFromZoneCenter()
        {
            Random.InitState(701);
            var zoneHost = Track(new GameObject("Outward Zone"));
            zoneHost.transform.position = new Vector3(5f, 0f, 0f);
            zoneHost.transform.localScale = Vector3.one * 2f;
            var zone = zoneHost.AddComponent<L07.SphereSpawnZone>();
            Set(zone, "surfaceOnly", true);
            Set(zone, "spawnConfig", new L07.SpawnZone.SpawnConfiguration
            {
                movementDirection = L07.SpawnZone.SpawnConfiguration.MovementDirection.Outward,
                speed = new L07.FloatRange { min = 3f, max = 3f },
                angularSpeed = new L07.FloatRange { min = 0f, max = 0f },
                scale = new L07.FloatRange { min = 1f, max = 1f },
                color = FixedColorRange(0.2f)
            });

            var factory = Factory07();
            var shape = Track(factory.Get(0));
            zone.ConfigureSpawn(shape);
            Vector3 outward = (shape.transform.localPosition - zoneHost.transform.position).normalized;
            Assert.That(Vector3.Dot(shape.Velocity.normalized, outward), Is.GreaterThan(0.999f));
            Assert.That(shape.Velocity.magnitude, Is.EqualTo(3f).Within(0.001f));
        }

        [Test]
        public void Objects07_CompositeOverrideConfigUsesParentConfigInsteadOfChild()
        {
            var childHost = Track(new GameObject("Child Zone"));
            var child = childHost.AddComponent<L07.SphereSpawnZone>();
            Set(child, "spawnConfig", new L07.SpawnZone.SpawnConfiguration
            {
                movementDirection = L07.SpawnZone.SpawnConfiguration.MovementDirection.Upward,
                speed = new L07.FloatRange { min = 1f, max = 1f },
                scale = new L07.FloatRange { min = 1f, max = 1f },
                color = FixedColorRange(0.1f)
            });

            var parentHost = Track(new GameObject("Parent Composite"));
            var parent = parentHost.AddComponent<L07.CompositeSpawnZone>();
            Set(parent, "spawnZones", new L07.SpawnZone[] { child });
            Set(parent, "overrideConfig", true);
            Set(parent, "spawnConfig", new L07.SpawnZone.SpawnConfiguration
            {
                movementDirection = L07.SpawnZone.SpawnConfiguration.MovementDirection.Forward,
                speed = new L07.FloatRange { min = 5f, max = 5f },
                scale = new L07.FloatRange { min = 1f, max = 1f },
                color = FixedColorRange(0.7f)
            });

            var factory = Factory07();
            var overridden = Track(factory.Get(0));
            parent.ConfigureSpawn(overridden);
            Assert.That(Vector3.Distance(overridden.Velocity, new Vector3(0f, 0f, 5f)), Is.LessThan(0.001f));

            Set(parent, "overrideConfig", false);
            var delegated = Track(factory.Get(0));
            parent.ConfigureSpawn(delegated);
            Assert.That(Vector3.Distance(delegated.Velocity, new Vector3(0f, 1f, 0f)), Is.LessThan(0.001f));
        }

        [UnityTest]
        public IEnumerator Objects07_SaveVersion4PersistsVelocitiesAndLoadsVersion3WithZeroVelocity()
        {
            var game = Lesson07Game(new[] { ObjectManagementTestScenes.First });
            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);

            var shape = Track(game.CreateShape());
            shape.AngularVelocity = new Vector3(10f, -20f, 30f);
            shape.Velocity = new Vector3(-1.5f, 2.5f, 0.5f);
            game.SaveGame();

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);
            Assert.That(Vector3.Distance(game.Shapes[0].AngularVelocity, new Vector3(10f, -20f, 30f)), Is.LessThan(0.001f));
            Assert.That(Vector3.Distance(game.Shapes[0].Velocity, new Vector3(-1.5f, 2.5f, 0.5f)), Is.LessThan(0.001f));

            // Write an older v3 save (no velocities) and verify it loads with zero velocities.
            int buildIndex = SceneUtility.GetBuildIndexByScenePath(ObjectManagementTestScenes.First);
            using (var writer = new BinaryWriter(File.Create(SavePath)))
            {
                writer.Write(-3);
                writer.Write(1);
                writer.Write(JsonUtility.ToJson(Random.state));
                writer.Write(0f); writer.Write(0f); writer.Write(0f); writer.Write(0f);
                writer.Write(buildIndex);
                writer.Write(0); // 0 persistent level objects
                writer.Write(0); writer.Write(0);
                WriteTransform(writer);
                WriteColor(writer, Color.green);
            }

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            Assert.That(game.Shapes[0].Color, Is.EqualTo(Color.green));
            Assert.That(game.Shapes[0].AngularVelocity, Is.EqualTo(Vector3.zero));
            Assert.That(game.Shapes[0].Velocity, Is.EqualTo(Vector3.zero));
        }

        // --- Lesson 08: More Factories ---

        [Test]
        public void Objects08_CompositeShapeSetsDistinctColorsPerRenderer()
        {
            var factory = CompositeFactory08();
            var shape = Track(factory.Get(0));
            Assert.That(shape.ColorCount, Is.EqualTo(3));

            var c0 = new Color(0.9f, 0.1f, 0.1f, 1f);
            var c1 = new Color(0.1f, 0.8f, 0.2f, 1f);
            var c2 = new Color(0.1f, 0.3f, 0.95f, 1f);
            shape.SetColor(c0, 0);
            shape.SetColor(c1, 1);
            shape.SetColor(c2, 2);

            Assert.That(shape.GetColor(0), Is.EqualTo(c0));
            Assert.That(shape.GetColor(1), Is.EqualTo(c1));
            Assert.That(shape.GetColor(2), Is.EqualTo(c2));

            var renderers = Get<MeshRenderer[]>(shape, "meshRenderers");
            var block = new MaterialPropertyBlock();
            renderers[0].GetPropertyBlock(block);
            Assert.That(block.GetColor("_BaseColor"), Is.EqualTo(c0));
            renderers[1].GetPropertyBlock(block);
            Assert.That(block.GetColor("_BaseColor"), Is.EqualTo(c1));
            renderers[2].GetPropertyBlock(block);
            Assert.That(block.GetColor("_BaseColor"), Is.EqualTo(c2));
        }

        [Test]
        public void Objects08_ShapeReclaimsToItsOwnOriginFactory()
        {
            var simpleFactory = SimpleFactory08();
            var compositeFactory = CompositeFactory08();
            var simple = Track(simpleFactory.Get(0));
            var composite = Track(compositeFactory.Get(0));
            Assert.That(simple.OriginFactory, Is.SameAs(simpleFactory));
            Assert.That(composite.OriginFactory, Is.SameAs(compositeFactory));

            simple.Recycle();
            composite.Recycle();
            Assert.That(simple.gameObject.scene, Is.EqualTo(simpleFactory.PoolScene));
            Assert.That(composite.gameObject.scene, Is.EqualTo(compositeFactory.PoolScene));
            Assert.That(simpleFactory.PoolScene, Is.Not.EqualTo(compositeFactory.PoolScene));
            Assert.That(Track(simpleFactory.Get(0)), Is.SameAs(simple));
            Assert.That(Track(compositeFactory.Get(0)), Is.SameAs(composite));
        }

        [Test]
        public void Objects08_WrongFactoryReclaimIsRejected()
        {
            var factoryA = SimpleFactory08();
            var factoryB = CompositeFactory08();
            var shape = Track(factoryA.Get(0));

            LogAssert.Expect(LogType.Error, "別の工場で作った形は回収できません。");
            factoryB.Reclaim(shape);
            Assert.That(shape.gameObject.activeSelf, Is.True);
        }

        [UnityTest]
        public IEnumerator Objects08_Version5SaveRestoresOriginFactoriesAndMultiColors()
        {
            var simpleFactory = SimpleFactory08();
            var compositeFactory = CompositeFactory08();
            var game = Lesson08Game(new[] { simpleFactory, compositeFactory },
                new[] { ObjectManagementTestScenes.FactoryLevel, ObjectManagementTestScenes.Second });

            Assert.That(game.SwitchLevel(1), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);

            var zone = Object.FindAnyObjectByType<L08.SphereSpawnZone>();
            Set(zone, "spawnConfig", new L08.SpawnZone.SpawnConfiguration
            {
                factories = new[] { compositeFactory },
                scale = new L07.FloatRange { min = 1f, max = 1f },
                color = FixedColorRange(0.3f),
                uniformColor = false
            });
            var composite = Track(game.CreateShape());
            var c0 = new Color(0.8f, 0.2f, 0.1f, 1f);
            var c1 = new Color(0.2f, 0.9f, 0.3f, 1f);
            var c2 = new Color(0.1f, 0.4f, 0.9f, 1f);
            composite.SetColor(c0, 0);
            composite.SetColor(c1, 1);
            composite.SetColor(c2, 2);

            Set(zone, "spawnConfig", new L08.SpawnZone.SpawnConfiguration
            {
                factories = new[] { simpleFactory },
                scale = new L07.FloatRange { min = 1f, max = 1f },
                color = FixedColorRange(0.6f),
                uniformColor = true
            });
            Track(game.CreateShape());

            game.SaveGame();
            Assert.That(game.SwitchLevel(2), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);

            Assert.That(game.CurrentLevel, Is.EqualTo(1));
            Assert.That(game.Shapes.Count, Is.EqualTo(2));
            Assert.That(game.Shapes[0].OriginFactory, Is.SameAs(compositeFactory));
            Assert.That(game.Shapes[0].GetColor(0), Is.EqualTo(c0));
            Assert.That(game.Shapes[0].GetColor(1), Is.EqualTo(c1));
            Assert.That(game.Shapes[0].GetColor(2), Is.EqualTo(c2));
            Assert.That(game.Shapes[1].OriginFactory, Is.SameAs(simpleFactory));
        }

        [Test]
        public void Objects08_LoadColorsHandlesMoreAndFewerSavedColors()
        {
            var factory = CompositeFactory08();
            var shape = Track(factory.Get(0)); // 3 renderers
            var expectedAngular = new Vector3(15f, 30f, 45f);
            var expectedVelocity = new Vector3(1f, -2f, 3f);

            // Case 1: 5 saved colors for a 3-renderer shape (extras must be skipped cleanly).
            using (var stream = new MemoryStream())
            {
                using (var bw = new BinaryWriter(stream, System.Text.Encoding.UTF8, true))
                {
                    var w = new L06.GameDataWriter(bw);
                    WriteTransform(bw);
                    w.Write(5);
                    for (int i = 0; i < 5; i++) w.Write(new Color(i * 0.2f, 0.5f, 0.5f, 1f));
                    w.Write(expectedAngular);
                    w.Write(expectedVelocity);
                }
                stream.Position = 0;
                using (var reader = new L06.GameDataReader(new BinaryReader(stream), 5))
                {
                    shape.Load(reader);
                }
            }
            Assert.That(shape.GetColor(2).r, Is.EqualTo(0.4f).Within(0.001f));
            Assert.That(Vector3.Distance(shape.AngularVelocity, expectedAngular), Is.LessThan(0.001f));
            Assert.That(Vector3.Distance(shape.Velocity, expectedVelocity), Is.LessThan(0.001f));

            // Case 2: 1 saved color for a 3-renderer shape (missing slots default to Color.white).
            using (var stream = new MemoryStream())
            {
                using (var bw = new BinaryWriter(stream, System.Text.Encoding.UTF8, true))
                {
                    var w = new L06.GameDataWriter(bw);
                    WriteTransform(bw);
                    w.Write(1);
                    w.Write(Color.red);
                    w.Write(expectedAngular);
                    w.Write(expectedVelocity);
                }
                stream.Position = 0;
                using (var reader = new L06.GameDataReader(new BinaryReader(stream), 5))
                {
                    shape.Load(reader);
                }
            }
            Assert.That(shape.GetColor(0), Is.EqualTo(Color.red));
            Assert.That(shape.GetColor(1), Is.EqualTo(Color.white));
            Assert.That(shape.GetColor(2), Is.EqualTo(Color.white));
            Assert.That(Vector3.Distance(shape.Velocity, expectedVelocity), Is.LessThan(0.001f));
        }

        [UnityTest]
        public IEnumerator Objects08_LoadsOlderVersion4SaveUsingFirstFactoryAndUniformColor()
        {
            var simpleFactory = SimpleFactory08();
            var compositeFactory = CompositeFactory08();
            var game = Lesson08Game(new[] { simpleFactory, compositeFactory },
                new[] { ObjectManagementTestScenes.First });
            int buildIndex = SceneUtility.GetBuildIndexByScenePath(ObjectManagementTestScenes.First);
            var savedColor = new Color(0.3f, 0.5f, 0.9f, 1f);
            using (var writer = new BinaryWriter(File.Create(SavePath)))
            {
                writer.Write(-4);
                writer.Write(1);
                writer.Write(JsonUtility.ToJson(Random.state));
                writer.Write(0f); writer.Write(0f); writer.Write(0f); writer.Write(0f);
                writer.Write(buildIndex);
                writer.Write(0);
                writer.Write(0); writer.Write(0); // shapeId, materialId (no factoryId in v4)
                WriteTransform(writer);
                WriteColor(writer, savedColor);
                WriteVector3(writer, new Vector3(5f, 10f, 15f));
                WriteVector3(writer, new Vector3(1f, 2f, 3f));
            }

            Assert.That(game.LoadGame(), Is.True);
            yield return WaitUntilLoaded(() => game.IsLoading);
            TrackAll(game.Shapes);
            Assert.That(game.Shapes.Count, Is.EqualTo(1));
            Assert.That(game.Shapes[0].OriginFactory, Is.SameAs(simpleFactory));
            Assert.That(game.Shapes[0].GetColor(0), Is.EqualTo(savedColor));
            Assert.That(Vector3.Distance(game.Shapes[0].AngularVelocity, new Vector3(5f, 10f, 15f)), Is.LessThan(0.001f));
            Assert.That(Vector3.Distance(game.Shapes[0].Velocity, new Vector3(1f, 2f, 3f)), Is.LessThan(0.001f));
        }

        // --- Helpers ---

        L05.Game Lesson05Game(string[] scenes)
        {
            var storage = Track(new GameObject("Storage 05")).AddComponent<L02.PersistentStorage>();
            storage.SavePath = SavePath;
            var game = Track(new GameObject("Game 05")).AddComponent<L05.Game>();
            game.enabled = false;
            Set(game, "shapeFactory", Factory04());
            Set(game, "storage", storage);
            Set(game, "levelScenes", scenes);
            return game;
        }

        L06.Game Lesson06Game(string[] scenes)
        {
            var storage = Track(new GameObject("Storage 06")).AddComponent<L06.PersistentStorage>();
            storage.SavePath = SavePath;
            var game = Track(new GameObject("Game 06")).AddComponent<L06.Game>();
            game.enabled = false;
            Set(game, "shapeFactory", Factory04());
            Set(game, "storage", storage);
            Set(game, "levelScenes", scenes);
            return game;
        }

        L07.Game Lesson07Game(string[] scenes)
        {
            var storage = Track(new GameObject("Storage 07")).AddComponent<L06.PersistentStorage>();
            storage.SavePath = SavePath;
            var game = Track(new GameObject("Game 07")).AddComponent<L07.Game>();
            game.enabled = false;
            Set(game, "shapeFactory", Factory07());
            Set(game, "storage", storage);
            Set(game, "levelScenes", scenes);
            return game;
        }

        L08.Game Lesson08Game(L08.ShapeFactory[] factories, string[] scenes)
        {
            var storage = Track(new GameObject("Storage 08")).AddComponent<L06.PersistentStorage>();
            storage.SavePath = SavePath;
            var game = Track(new GameObject("Game 08")).AddComponent<L08.Game>();
            game.enabled = false;
            Set(game, "shapeFactories", factories);
            Set(game, "storage", storage);
            Set(game, "levelScenes", scenes);
            game.RegisterFactories();
            return game;
        }

        L04.ShapeFactory Factory04()
        {
            var prefabs = new L02.Shape[2];
            for (int i = 0; i < 2; i++)
            {
                var item = Track(GameObject.CreatePrimitive(i == 0 ? PrimitiveType.Cube : PrimitiveType.Sphere));
                item.SetActive(false);
                prefabs[i] = item.AddComponent<L02.Shape>();
            }
            var factory = Track(ScriptableObject.CreateInstance<L04.ShapeFactory>());
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", UrpMaterials());
            Set(factory, "recycle", true);
            return factory;
        }

        L07.ShapeFactory Factory07()
        {
            var prefabs = new L07.Shape[2];
            for (int i = 0; i < 2; i++)
            {
                var item = Track(GameObject.CreatePrimitive(i == 0 ? PrimitiveType.Cube : PrimitiveType.Sphere));
                item.SetActive(false);
                prefabs[i] = item.AddComponent<L07.Shape>();
            }
            var factory = Track(ScriptableObject.CreateInstance<L07.ShapeFactory>());
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", UrpMaterials());
            Set(factory, "recycle", true);
            return factory;
        }

        L08.ShapeFactory SimpleFactory08()
        {
            var prefabs = new L08.Shape[2];
            for (int i = 0; i < 2; i++)
            {
                var item = Track(GameObject.CreatePrimitive(i == 0 ? PrimitiveType.Cube : PrimitiveType.Sphere));
                item.SetActive(false);
                var shape = item.AddComponent<L08.Shape>();
                Set(shape, "meshRenderers", new[] { item.GetComponent<MeshRenderer>() });
                prefabs[i] = shape;
            }
            var factory = Track(ScriptableObject.CreateInstance<L08.ShapeFactory>());
            factory.name = "Simple Shape Factory";
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", UrpMaterials());
            Set(factory, "recycle", true);
            return factory;
        }

        L08.ShapeFactory CompositeFactory08()
        {
            var root = Track(GameObject.CreatePrimitive(PrimitiveType.Capsule));
            root.SetActive(false);
            var child1 = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            child1.transform.SetParent(root.transform, false);
            child1.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            var child2 = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            child2.transform.SetParent(root.transform, false);
            child2.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            var shape = root.AddComponent<L08.Shape>();
            Set(shape, "meshRenderers", new[]
            {
                root.GetComponent<MeshRenderer>(),
                child1.GetComponent<MeshRenderer>(),
                child2.GetComponent<MeshRenderer>()
            });

            var factory = Track(ScriptableObject.CreateInstance<L08.ShapeFactory>());
            factory.name = "Composite Shape Factory";
            Set(factory, "prefabs", new[] { shape });
            Set(factory, "materials", UrpMaterials());
            Set(factory, "recycle", true);
            return factory;
        }

        Material[] UrpMaterials()
        {
            var shader = Shader.Find("Universal Render Pipeline/Lit");
            Assert.That(shader, Is.Not.Null);
            return new[] { Track(new Material(shader)), Track(new Material(shader)) };
        }

        static L07.ColorRangeHSV FixedColorRange(float hue) => new L07.ColorRangeHSV
        {
            hue = new L07.FloatRange { min = hue, max = hue },
            saturation = new L07.FloatRange { min = 0.8f, max = 0.8f },
            value = new L07.FloatRange { min = 0.9f, max = 0.9f }
        };

        static IEnumerator WaitUntilLoaded(Func<bool> isLoading)
        {
            var deadline = Time.realtimeSinceStartup + 10f;
            while (isLoading() && Time.realtimeSinceStartup < deadline) yield return null;
            Assert.That(isLoading(), Is.False, "シーンの非同期読み込みが完了する必要があります。");
        }

        static void WriteTransform(BinaryWriter writer)
        {
            writer.Write(1.25f); writer.Write(-2.5f); writer.Write(3.75f);
            var rotation = Quaternion.Euler(17f, 43f, -29f);
            writer.Write(rotation.x); writer.Write(rotation.y); writer.Write(rotation.z); writer.Write(rotation.w);
            writer.Write(0.5f); writer.Write(1.5f); writer.Write(2.5f);
        }

        static void AssertTransform(Transform transform)
        {
            Assert.That(Vector3.Distance(transform.localPosition, new Vector3(1.25f, -2.5f, 3.75f)), Is.LessThan(0.0001f));
            Assert.That(Quaternion.Angle(transform.localRotation, Quaternion.Euler(17f, 43f, -29f)), Is.LessThan(0.001f));
            Assert.That(Vector3.Distance(transform.localScale, new Vector3(0.5f, 1.5f, 2.5f)), Is.LessThan(0.0001f));
        }

        static void WriteColor(BinaryWriter writer, Color color)
        {
            writer.Write(color.r); writer.Write(color.g); writer.Write(color.b); writer.Write(color.a);
        }

        static void WriteVector3(BinaryWriter writer, Vector3 value)
        {
            writer.Write(value.x); writer.Write(value.y); writer.Write(value.z);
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
