using System.Collections;
using System.Collections.Generic;
using System.Reflection;
using CSharpLearn.Movement;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public class SwimInputTests : InputTestFixture
    {
        [UnityTest]
        public IEnumerator Movement09_KeyboardAndGamepadCanSwimUpAndDown()
        {
            var keyboard = InputSystem.AddDevice<Keyboard>();
            var gamepad = InputSystem.AddDevice<Gamepad>();
            using var swim = SwimInput.CreateSwim();
            swim.Enable();
            Press(keyboard.spaceKey);
            yield return null;
            Assert.That(swim.ReadValue<float>(), Is.EqualTo(1f));
            Release(keyboard.spaceKey);
            yield return null;
            Press(keyboard.xKey);
            yield return null;
            Assert.That(swim.ReadValue<float>(), Is.EqualTo(-1f));
            Release(keyboard.xKey);
            yield return null;
            Press(gamepad.buttonSouth);
            yield return null;
            Assert.That(swim.ReadValue<float>(), Is.EqualTo(1f));
            Release(gamepad.buttonSouth);
            yield return null;
            Press(gamepad.buttonEast);
            yield return null;
            Assert.That(swim.ReadValue<float>(), Is.EqualTo(-1f));
            Release(gamepad.buttonEast);
            yield return null;
            Assert.That(swim.ReadValue<float>(), Is.Zero);

            var water = new GameObject("Input test water");
            var source = new GameObject("Input test gravity");
            var player = new GameObject("Keyboard chord swimmer");
            try
            {
                water.layer = 4;
                var trigger = water.AddComponent<BoxCollider>();
                trigger.size = Vector3.one * 20f;
                trigger.isTrigger = true;
                source.AddComponent<GravitySource>();
                var sphere = player.AddComponent<SwimmingSphere>();
                yield return new WaitForFixedUpdate();
                yield return new WaitForFixedUpdate();
                // 入力の状態を書き換える前に、通常のフレームへ戻します。
                yield return null;
                Press(keyboard.wKey);
                yield return null;
                Press(keyboard.dKey);
                yield return null;
                Press(keyboard.spaceKey);
                yield return null;
                yield return new WaitForFixedUpdate();
                var input = (Vector3)typeof(SwimmingSphere).GetField("playerInput",
                    BindingFlags.Instance | BindingFlags.NonPublic).GetValue(sphere);
                Vector3 expected = Vector3.one.normalized;
                Assert.That(input.x, Is.EqualTo(expected.x).Within(0.001f));
                Assert.That(input.y, Is.EqualTo(expected.y).Within(0.001f));
                Assert.That(input.z, Is.EqualTo(expected.z).Within(0.001f));
            }
            finally
            {
                Object.DestroyImmediate(player);
                Object.DestroyImmediate(source);
                Object.DestroyImmediate(water);
            }
        }
    }

    public class SwimmingEnvironmentRollingTests
    {
        readonly List<Object> resources = new();
        Vector3 previousGravity;
        float previousTimeScale, previousFixedDeltaTime;
        bool previousQueriesHitTriggers;

        [SetUp]
        public void Prepare()
        {
            previousGravity = Physics.gravity;
            previousTimeScale = Time.timeScale;
            previousFixedDeltaTime = Time.fixedDeltaTime;
            previousQueriesHitTriggers = Physics.queriesHitTriggers;
            Physics.gravity = new Vector3(0f, -9.81f, 0f);
            Physics.queriesHitTriggers = false;
            Time.timeScale = 1f;
            Time.fixedDeltaTime = 0.02f;
            Create("Default gravity").AddComponent<GravitySource>();
        }

        [TearDown]
        public void Restore()
        {
            foreach (var resource in resources)
            {
                if (resource is GameObject instance && instance != null &&
                    instance.TryGetComponent(out DetectionZone zone))
                {
                    Get<UnityEvent>(zone, "onFirstEnter").RemoveAllListeners();
                    Get<UnityEvent>(zone, "onLastExit").RemoveAllListeners();
                }
            }
            for (int i = resources.Count - 1; i >= 0; i--)
            {
                if (resources[i] != null) Object.DestroyImmediate(resources[i]);
            }
            resources.Clear();
            Physics.gravity = previousGravity;
            Physics.queriesHitTriggers = previousQueriesHitTriggers;
            Time.timeScale = previousTimeScale;
            Time.fixedDeltaTime = previousFixedDeltaTime;
        }

        [UnityTest]
        public IEnumerator Movement09_BuoyancyChangesFallingIntoRising()
        {
            Water();
            var swimmer = Sphere<SwimmingSphere>(Vector3.zero);
            Set(swimmer, "buoyancy", 1.5f);
            Set(swimmer, "maxSwimAcceleration", 0f);
            var dry = Sphere<SwimmingSphere>(Vector3.right * 30f);
            yield return Steps(20);
            Assert.That(swimmer.GetComponent<Rigidbody>().linearVelocity.y, Is.GreaterThan(0.8f));
            Assert.That(dry.GetComponent<Rigidbody>().linearVelocity.y, Is.LessThan(-3f));
            Assert.That(swimmer.IsSwimming, Is.True);
        }

        [UnityTest]
        public IEnumerator Movement09_WaterDragReducesSpeedBeforeSwimmingAcceleration()
        {
            Water();
            var swimmer = Sphere<SwimmingSphere>(Vector3.zero);
            Set(swimmer, "waterDrag", 3f);
            Set(swimmer, "maxSwimAcceleration", 0f);
            var body = swimmer.GetComponent<Rigidbody>();
            yield return Steps(3);
            body.linearVelocity = Vector3.right * 5f;
            yield return Steps(10);
            Assert.That(body.linearVelocity.x, Is.InRange(2.4f, 3.1f));
        }

        [UnityTest]
        public IEnumerator Movement09_VerticalInputSwimsBothAboveAndBelowStartingHeight()
        {
            Water();
            var swimmer = Sphere<SwimmingSphere>(Vector3.zero);
            swimmer.SetSwimInput(1f);
            yield return Steps(30);
            float high = swimmer.transform.position.y;
            Assert.That(high, Is.GreaterThan(0.4f));
            swimmer.SetSwimInput(-1f);
            yield return Steps(70);
            Assert.That(swimmer.transform.position.y, Is.LessThan(high - 0.4f));
            Assert.That(swimmer.GetComponent<Rigidbody>().linearVelocity.y, Is.LessThan(-1f));
        }

        [UnityTest]
        public IEnumerator Movement09_MovingWaterCarriesSwimmerWithoutMovementInput()
        {
            var water = Water();
            water.AddComponent<Rigidbody>().isKinematic = true;
            var driver = water.AddComponent<MovementTestPlatformDriver>();
            var swimmer = Sphere<SwimmingSphere>(Vector3.zero);
            yield return Steps(10);
            driver.translation = Vector3.right;
            yield return Steps(70);
            Assert.That(swimmer.ConnectionVelocity.x, Is.EqualTo(1f).Within(0.05f));
            Assert.That(swimmer.transform.position.x, Is.GreaterThan(0.8f));
        }

        [UnityTest]
        public IEnumerator Movement09_FloatingBodyReceivesUpwardBuoyancy()
        {
            Water();
            var instance = Primitive(PrimitiveType.Cube, "Floating box");
            var body = instance.AddComponent<Rigidbody>();
            body.linearDamping = 0f;
            var floating = instance.AddComponent<FloatingBody>();
            Set(floating, "buoyancy", 2f);
            yield return Steps(15);
            Assert.That(body.linearVelocity.y, Is.GreaterThan(1.5f));
            Assert.That(body.position.y, Is.GreaterThan(0.15f));
        }

        [UnityTest]
        public IEnumerator Movement10_RotatedAccelerationZoneLaunchesAlongItsOwnUpAxis()
        {
            var zone = Trigger("Horizontal jump pad");
            zone.transform.rotation = Quaternion.Euler(0f, 0f, -90f);
            var acceleration = zone.AddComponent<AccelerationZone>();
            Set(acceleration, "acceleration", 0f);
            Set(acceleration, "speed", 8f);
            var body = Body("Launched body", Vector3.zero);
            body.linearVelocity = Vector3.forward * 2f;
            yield return Steps(2);
            Assert.That(body.linearVelocity.x, Is.EqualTo(8f).Within(0.05f));
            Assert.That(body.linearVelocity.z, Is.EqualTo(2f).Within(0.05f));
        }

        [UnityTest]
        public IEnumerator Movement10_ContinuousAccelerationBuildsSpeedOverSeveralSteps()
        {
            var zone = Trigger("Levitation zone");
            var acceleration = zone.AddComponent<AccelerationZone>();
            Set(acceleration, "acceleration", 4f);
            Set(acceleration, "speed", 8f);
            var body = Body("Levitated body", Vector3.zero);
            yield return Steps(10);
            Assert.That(body.linearVelocity.y, Is.InRange(0.6f, 1f));
            yield return Steps(10);
            Assert.That(body.linearVelocity.y, Is.InRange(1.3f, 1.9f));
        }

        [UnityTest]
        public IEnumerator Movement10_JumpPadPreventsGroundSnapFromCancelingLaunch()
        {
            var floor = Primitive(PrimitiveType.Cube, "Floor beside jump pad");
            floor.transform.position = Vector3.down * 0.5f;
            floor.transform.localScale = new Vector3(20f, 1f, 20f);
            var sphere = Sphere<ReactiveSphere>(Vector3.up * 0.51f);
            yield return Steps(15);
            Assert.That(sphere.IsGrounded, Is.True);
            var zone = Trigger("Jump pad on floor");
            zone.transform.position = new Vector3(3f, 1f, 0f);
            zone.GetComponent<BoxCollider>().size = new Vector3(2f, 2f, 4f);
            var acceleration = zone.AddComponent<AccelerationZone>();
            Set(acceleration, "acceleration", 0f);
            Set(acceleration, "speed", 10f);
            sphere.SetInput(Vector2.right);
            var body = sphere.GetComponent<Rigidbody>();
            for (int i = 0; i < 120 && body.linearVelocity.y < 5f; i++)
                yield return new WaitForFixedUpdate();
            Assert.That(body.linearVelocity.y, Is.GreaterThan(5f), "The sphere must enter the pad.");
            yield return Steps(10);
            Assert.That(sphere.transform.position.y, Is.GreaterThan(1.5f));
            Assert.That(body.linearVelocity.y, Is.GreaterThan(5f));
        }

        [UnityTest]
        public IEnumerator Movement10_DetectionWaitsForLastColliderBeforeExitEvent()
        {
            var zone = Trigger("Detection zone").AddComponent<DetectionZone>();
            int enters = 0, exits = 0;
            Get<UnityEvent>(zone, "onFirstEnter").AddListener(() => enters++);
            Get<UnityEvent>(zone, "onLastExit").AddListener(() => exits++);
            var first = Body("First visitor", Vector3.left);
            var second = Body("Second visitor", Vector3.right);
            yield return Steps(3);
            Assert.That(enters, Is.EqualTo(1));
            first.position = Vector3.left * 30f;
            yield return Steps(3);
            Assert.That(exits, Is.Zero);
            second.position = Vector3.right * 30f;
            yield return Steps(3);
            Assert.That(exits, Is.EqualTo(1));
        }

        [UnityTest]
        public IEnumerator Movement10_DisablingOccupiedDetectionZoneSendsOneExitEvent()
        {
            var zone = Trigger("Detection zone").AddComponent<DetectionZone>();
            int exits = 0;
            Get<UnityEvent>(zone, "onLastExit").AddListener(() => exits++);
            Body("Visitor", Vector3.zero);
            yield return Steps(3);
            zone.enabled = false;
            Assert.That(exits, Is.EqualTo(1));
            yield return Steps(3);
            Assert.That(exits, Is.EqualTo(1));
        }

        [UnityTest]
        public IEnumerator Movement10_TriggerEventsMovePlatformAndReturnItAfterExit()
        {
            var zone = Trigger("Platform switch").AddComponent<DetectionZone>();
            var platform = Create("Event-driven platform");
            var body = platform.AddComponent<Rigidbody>();
            body.isKinematic = true;
            var interpolator = platform.AddComponent<PositionInterpolator>();
            Set(interpolator, "body", body);
            Set(interpolator, "from", Vector3.zero);
            Set(interpolator, "to", Vector3.right * 3f);
            var slider = platform.AddComponent<AutomaticSlider>();
            Set(slider, "duration", 0.2f);
            slider.Reversed = true;
            slider.enabled = false;
            Get<UnityEvent<float>>(slider, "onValueChanged").AddListener(interpolator.Interpolate);
            Get<UnityEvent>(zone, "onFirstEnter").AddListener(() =>
            {
                slider.Reversed = false;
                slider.enabled = true;
            });
            Get<UnityEvent>(zone, "onLastExit").AddListener(() =>
            {
                slider.Reversed = true;
                slider.enabled = true;
            });
            var visitor = Body("Switch visitor", Vector3.zero);
            yield return Steps(25);
            Assert.That(body.position.x, Is.EqualTo(3f).Within(0.1f));
            visitor.position = Vector3.forward * 30f;
            yield return Steps(25);
            Assert.That(body.position.x, Is.EqualTo(0f).Within(0.1f));
        }

        [UnityTest]
        public IEnumerator Movement11_DecelerationPreservesVelocityDirection()
        {
            var sphere = Sphere<RollingSphere>(Vector3.up * 10f);
            Set(sphere, "maxAirAcceleration", 10f);
            var body = sphere.GetComponent<Rigidbody>();
            body.linearVelocity = new Vector3(3f, 0f, 4f);
            yield return Steps(10);
            Vector2 horizontal = new Vector2(body.linearVelocity.x, body.linearVelocity.z);
            Assert.That(horizontal.magnitude, Is.InRange(2.5f, 3.3f));
            Assert.That(horizontal.x / horizontal.y, Is.EqualTo(0.75f).Within(0.001f));
        }

        [Test]
        public void Movement11_GroundRollingAngleEqualsTravelDistanceDividedByRadius()
        {
            var sphere = RollingBall(out var ball);
            Set(sphere, "<IsGrounded>k__BackingField", true);
            sphere.GetComponent<Rigidbody>().linearVelocity = Vector3.right * 2f;
            sphere.UpdateBall(0.25f);
            Quaternion expected = Quaternion.AngleAxis(-Mathf.Rad2Deg, Vector3.forward);
            Assert.That(Quaternion.Angle(ball.localRotation, expected), Is.LessThan(0.01f));
            Assert.That(sphere.GetComponent<Rigidbody>().rotation, Is.EqualTo(Quaternion.identity));
        }

        [Test]
        public void Movement11_AirRollingUsesConfiguredRotationFactor()
        {
            var sphere = RollingBall(out var ball);
            Set(sphere, "ballAirRotation", 0.25f);
            sphere.GetComponent<Rigidbody>().linearVelocity = Vector3.right * 2f;
            sphere.UpdateBall(0.25f);
            Quaternion expected = Quaternion.AngleAxis(-Mathf.Rad2Deg * 0.25f, Vector3.forward);
            Assert.That(Quaternion.Angle(ball.localRotation, expected), Is.LessThan(0.01f));
        }

        [Test]
        public void Movement11_SummedSteepContactNormalsPreserveOriginalRotationScale()
        {
            var sphere = RollingBall(out var ball);
            Set(sphere, "lastOnSteep", true);
            Set(sphere, "lastSteepNormal", Vector3.right * 2f);
            sphere.GetComponent<Rigidbody>().linearVelocity = Vector3.forward * 2f;
            sphere.UpdateBall(0.25f);
            Quaternion expected = Quaternion.AngleAxis(-2f * Mathf.Rad2Deg, Vector3.up);
            Assert.That(Quaternion.Angle(ball.localRotation, expected), Is.LessThan(0.01f));
        }

        [Test]
        public void Movement11_RestingBallFollowsConnectedPlatformRotation()
        {
            var sphere = RollingBall(out var ball);
            var platform = Create("Rotating platform").AddComponent<Rigidbody>();
            platform.useGravity = false;
            platform.angularVelocity = Vector3.up;
            Set(sphere, "lastConnectedBody", platform);
            Set(sphere, "lastPreviousConnectedBody", platform);
            sphere.UpdateBall(0.25f);
            Quaternion expected = Quaternion.AngleAxis(Mathf.Rad2Deg * 0.25f, Vector3.up);
            Assert.That(Quaternion.Angle(ball.localRotation, expected), Is.LessThan(0.01f));
        }

        [Test]
        public void Movement11_AlignmentTurnsOnlyAsFarAsDistanceAllows()
        {
            var sphere = RollingBall(out var ball);
            Set(sphere, "<IsGrounded>k__BackingField", true);
            Set(sphere, "ballAlignSpeed", 90f);
            sphere.GetComponent<Rigidbody>().linearVelocity = Vector3.forward * 2f;
            sphere.UpdateBall(0.25f);
            Quaternion rollOnly = Quaternion.AngleAxis(Mathf.Rad2Deg, Vector3.right);
            Assert.That(Quaternion.Angle(rollOnly, ball.localRotation),
                Is.EqualTo(45f).Within(0.01f));
        }

        RollingSphere RollingBall(out Transform ball)
        {
            var sphere = Sphere<RollingSphere>(Vector3.zero);
            ball = Create("Visible ball").transform;
            ball.SetParent(sphere.transform, false);
            Set(sphere, "ball", ball);
            Set(sphere, "ballRadius", 0.5f);
            Set(sphere, "ballAlignSpeed", 0f);
            return sphere;
        }

        GameObject Water()
        {
            var water = Trigger("Water volume");
            water.layer = 4;
            return water;
        }

        GameObject Trigger(string name)
        {
            var instance = Create(name);
            var collider = instance.AddComponent<BoxCollider>();
            collider.size = Vector3.one * 20f;
            collider.isTrigger = true;
            return instance;
        }

        Rigidbody Body(string name, Vector3 position)
        {
            var instance = Primitive(PrimitiveType.Sphere, name);
            instance.transform.position = position;
            var body = instance.AddComponent<Rigidbody>();
            body.useGravity = false;
            body.linearDamping = 0f;
            return body;
        }

        T Sphere<T>(Vector3 position) where T : SwimmingSphere
        {
            var instance = Primitive(PrimitiveType.Sphere, typeof(T).Name);
            instance.layer = 8;
            instance.transform.position = position;
            var body = instance.AddComponent<Rigidbody>();
            body.constraints = RigidbodyConstraints.FreezeRotation;
            body.linearDamping = 0f;
            var sphere = instance.AddComponent<T>();
            sphere.SetInput(Vector2.zero);
            sphere.SetSwimInput(0f);
            sphere.SetClimbInput(false);
            return sphere;
        }

        GameObject Primitive(PrimitiveType type, string name)
        {
            var instance = Track(GameObject.CreatePrimitive(type));
            instance.name = name;
            return instance;
        }

        GameObject Create(string name) => Track(new GameObject(name));

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        static FieldInfo Field(object target, string name)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.Public |
                    BindingFlags.NonPublic | BindingFlags.DeclaredOnly);
                if (field != null) return field;
            }
            Assert.Fail($"Missing field {name}");
            return null;
        }

        static void Set(object target, string name, object value) => Field(target, name).SetValue(target, value);
        static T Get<T>(object target, string name) => (T)Field(target, name).GetValue(target);

        static IEnumerator Steps(int count)
        {
            for (int i = 0; i < count; i++) yield return new WaitForFixedUpdate();
        }
    }
}
