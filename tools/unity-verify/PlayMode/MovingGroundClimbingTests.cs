using System.Collections;
using System.Collections.Generic;
using System.Reflection;
using CSharpLearn.Movement;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public class ClimbInputTests : InputTestFixture
    {
        [Test]
        public void Movement08_KeyboardAndGamepadHoldAndReleaseClimb()
        {
            var keyboard = InputSystem.AddDevice<Keyboard>();
            var gamepad = InputSystem.AddDevice<Gamepad>();
            using var action = ClimbInput.CreateClimb();
            action.Enable();
            Assert.That(action.IsPressed(), Is.False);
            Press(keyboard.leftShiftKey);
            Assert.That(action.IsPressed(), Is.True);
            Release(keyboard.leftShiftKey);
            Assert.That(action.IsPressed(), Is.False);
            Press(gamepad.buttonWest);
            Assert.That(action.IsPressed(), Is.True);
            Release(gamepad.buttonWest);
            Assert.That(action.IsPressed(), Is.False);
        }
    }

    [DefaultExecutionOrder(-100)]
    public class MovementTestPlatformDriver : MonoBehaviour
    {
        public Vector3 translation;
        public float rotationSpeed;
        Rigidbody body;

        void Awake() => body = GetComponent<Rigidbody>();

        void FixedUpdate()
        {
            body.MovePosition(body.position + translation * Time.fixedDeltaTime);
            body.MoveRotation(Quaternion.Euler(0f, rotationSpeed * Time.fixedDeltaTime, 0f) *
                body.rotation);
        }
    }

    public class MovingGroundClimbingTests
    {
        readonly List<Object> resources = new();
        Vector3 previousGravity;
        float previousTimeScale, previousFixedDeltaTime;

        [SetUp]
        public void Prepare()
        {
            previousGravity = Physics.gravity;
            previousTimeScale = Time.timeScale;
            previousFixedDeltaTime = Time.fixedDeltaTime;
            Physics.gravity = new Vector3(0f, -9.81f, 0f);
            Time.timeScale = 1f;
            Time.fixedDeltaTime = 0.02f;
            Track(new GameObject("Default gravity source")).AddComponent<GravitySource>();
        }

        [TearDown]
        public void Restore()
        {
            for (int i = resources.Count - 1; i >= 0; i--)
            {
                if (resources[i] != null) Object.DestroyImmediate(resources[i]);
            }
            resources.Clear();
            Physics.gravity = previousGravity;
            Time.timeScale = previousTimeScale;
            Time.fixedDeltaTime = previousFixedDeltaTime;
        }

        [UnityTest]
        public IEnumerator Movement07_StationaryInputRidesTranslatingPlatform()
        {
            var platform = Platform();
            var sphere = Sphere<PlatformSphere>(new Vector3(0f, 0.51f, 0f));
            yield return Steps(20);
            float offset = sphere.transform.position.x - platform.transform.position.x;
            platform.translation = Vector3.right;
            yield return Steps(75);
            Assert.That(sphere.transform.position.x, Is.GreaterThan(1f));
            Assert.That(sphere.transform.position.x - platform.transform.position.x,
                Is.EqualTo(offset).Within(0.25f));
            Assert.That(sphere.ConnectionVelocity.x, Is.EqualTo(1f).Within(0.05f));
        }

        [UnityTest]
        public IEnumerator Movement07_OffCenterSphereRidesRotatingPlatform()
        {
            var platform = Platform();
            var sphere = Sphere<PlatformSphere>(new Vector3(2f, 0.51f, 0f));
            yield return Steps(20);
            platform.rotationSpeed = 15f;
            yield return Steps(100);
            Vector3 position = sphere.transform.position;
            Assert.That(position.z, Is.LessThan(-0.7f));
            Assert.That(position.x, Is.LessThan(1.9f));
            Assert.That(new Vector2(position.x, position.z).magnitude,
                Is.EqualTo(2f).Within(0.3f));
        }

        [UnityTest]
        public IEnumerator Movement07_JumpKeepsHorizontalPlatformMomentum()
        {
            var platform = Platform();
            var sphere = Sphere<PlatformSphere>(new Vector3(0f, 0.51f, 0f));
            yield return Steps(20);
            platform.translation = Vector3.right;
            yield return Steps(40);
            sphere.SetInput(Vector2.zero, true);
            yield return Steps(4);
            Assert.That(sphere.transform.position.y, Is.GreaterThan(0.8f));
            Assert.That(sphere.GetComponent<Rigidbody>().linearVelocity.x, Is.GreaterThan(0.75f));
            Assert.That(sphere.IsGrounded, Is.False);
        }

        [Test]
        public void Movement07_LighterDynamicBodyDoesNotSupplyConnectionVelocity()
        {
            var platform = Platform();
            var connected = platform.GetComponent<Rigidbody>();
            connected.isKinematic = false;
            connected.mass = 0.1f;
            var sphere = Sphere<PlatformSphere>(Vector3.up);
            Set(sphere, "connectedBody", connected);
            Set(sphere, "previousConnectedBody", connected);
            Set(sphere, "connectionLocalPosition", Vector3.zero);
            Set(sphere, "connectionWorldPosition", Vector3.left);
            Invoke(sphere, "UpdateConnection");
            Assert.That(sphere.ConnectionVelocity, Is.EqualTo(Vector3.zero));
            connected.mass = 2f;
            Invoke(sphere, "UpdateConnection");
            Assert.That(sphere.ConnectionVelocity.x, Is.EqualTo(50f).Within(0.01f));
        }

        [Test]
        public void Movement07_NewConnectionStartsWithoutPositionDifferenceSpike()
        {
            var platform = Platform();
            var sphere = Sphere<PlatformSphere>(Vector3.up);
            platform.transform.position = Vector3.right * 100f;
            Set(sphere, "connectedBody", platform.GetComponent<Rigidbody>());
            Set(sphere, "connectionWorldPosition", Vector3.zero);
            Invoke(sphere, "UpdateConnection");
            Assert.That(sphere.ConnectionVelocity, Is.EqualTo(Vector3.zero));
            Assert.That(sphere.ConnectedBody, Is.EqualTo(platform.GetComponent<Rigidbody>()));
        }

        [UnityTest]
        public IEnumerator Movement08_HeldClimbMovesUpVerticalWall()
        {
            Wall();
            var sphere = Climber();
            yield return Steps(60);
            Assert.That(sphere.IsClimbing, Is.True);
            Assert.That(sphere.transform.position.y, Is.GreaterThan(2.5f));
            Assert.That(sphere.transform.position.z, Is.EqualTo(-0.5f).Within(0.12f));
        }

        [UnityTest]
        public IEnumerator Movement08_ExcludedLayerCannotBeClimbed()
        {
            Wall(11);
            var sphere = Climber();
            yield return Steps(30);
            Assert.That(sphere.IsClimbing, Is.False);
            Assert.That(sphere.transform.position.y, Is.LessThan(0f));
        }

        [UnityTest]
        public IEnumerator Movement08_ReleasingClimbFallsFromWall()
        {
            Wall();
            var sphere = Climber();
            yield return Steps(30);
            Assert.That(sphere.IsClimbing, Is.True);
            float height = sphere.transform.position.y;
            sphere.SetInput(Vector2.zero);
            sphere.SetClimbInput(false);
            yield return Steps(35);
            Assert.That(sphere.IsClimbing, Is.False);
            Assert.That(sphere.transform.position.y, Is.LessThan(height - 0.5f));
        }

        [UnityTest]
        public IEnumerator Movement08_JumpLeavesWallWithoutImmediateGrip()
        {
            Wall();
            var sphere = Climber();
            yield return Steps(25);
            Assert.That(sphere.IsClimbing, Is.True);
            sphere.SetInput(Vector2.zero, true);
            yield return Steps(3);
            Assert.That(sphere.IsClimbing, Is.False);
            Assert.That(sphere.GetComponent<Rigidbody>().linearVelocity.z, Is.LessThan(-2f));
            Assert.That(sphere.transform.position.z, Is.LessThan(-0.65f));
        }

        [UnityTest]
        public IEnumerator Movement08_ClimbingFollowsMovingWall()
        {
            var wall = Wall();
            var body = wall.AddComponent<Rigidbody>();
            body.isKinematic = true;
            var driver = wall.AddComponent<MovementTestPlatformDriver>();
            var sphere = Climber();
            yield return Steps(20);
            driver.translation = Vector3.right * 0.75f;
            yield return Steps(60);
            Assert.That(sphere.IsClimbing, Is.True);
            Assert.That(sphere.transform.position.x, Is.GreaterThan(0.6f));
            Assert.That(sphere.ConnectionVelocity.x, Is.EqualTo(0.75f).Within(0.05f));
        }

        ClimbingSphere Climber()
        {
            var sphere = Sphere<ClimbingSphere>(new Vector3(0f, 1f, -0.49f));
            sphere.SetInput(Vector2.up);
            sphere.SetClimbInput(true);
            return sphere;
        }

        GameObject Wall(int layer = 0)
        {
            var wall = Primitive(PrimitiveType.Cube, "Climbing wall");
            wall.layer = layer;
            wall.transform.position = new Vector3(0f, 5f, 0.5f);
            wall.transform.localScale = new Vector3(20f, 30f, 1f);
            return wall;
        }

        MovementTestPlatformDriver Platform()
        {
            var platform = Primitive(PrimitiveType.Cube, "Moving platform");
            platform.transform.position = new Vector3(0f, -0.5f, 0f);
            platform.transform.localScale = new Vector3(12f, 1f, 12f);
            platform.AddComponent<Rigidbody>().isKinematic = true;
            return platform.AddComponent<MovementTestPlatformDriver>();
        }

        T Sphere<T>(Vector3 position) where T : GravitySphere
        {
            var instance = Primitive(PrimitiveType.Sphere, typeof(T).Name);
            instance.layer = 8;
            instance.transform.position = position;
            var body = instance.AddComponent<Rigidbody>();
            body.constraints = RigidbodyConstraints.FreezeRotation;
            body.linearDamping = 0f;
            var material = Track(new PhysicsMaterial("Frictionless verification")
            {
                staticFriction = 0f,
                dynamicFriction = 0f,
                frictionCombine = PhysicsMaterialCombine.Minimum
            });
            instance.GetComponent<Collider>().sharedMaterial = material;
            var sphere = instance.AddComponent<T>();
            sphere.SetInput(Vector2.zero);
            return sphere;
        }

        GameObject Primitive(PrimitiveType type, string name)
        {
            var instance = Track(GameObject.CreatePrimitive(type));
            instance.name = name;
            return instance;
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        static void Set(object target, string name, object value)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic |
                    BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            Assert.Fail($"Missing setting {name}");
        }

        static void Invoke(object target, string name)
        {
            typeof(PlatformSphere).GetMethod(name,
                BindingFlags.Instance | BindingFlags.NonPublic).Invoke(target, null);
        }

        static IEnumerator Steps(int count)
        {
            for (int i = 0; i < count; i++) yield return new WaitForFixedUpdate();
        }
    }
}
