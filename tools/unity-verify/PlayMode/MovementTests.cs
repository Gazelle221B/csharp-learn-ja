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
    public class MovementInputTests : InputTestFixture
    {
        [Test]
        public void Movement01_WASDProducesNormalizedDiagonalInput()
        {
            var keyboard = InputSystem.AddDevice<Keyboard>();
            using var move = MovementInput.CreateMove();
            move.Enable();
            Press(keyboard.wKey);
            Press(keyboard.dKey);

            var input = move.ReadValue<Vector2>();
            Assert.That(input.x, Is.GreaterThan(0.5f));
            Assert.That(input.y, Is.GreaterThan(0.5f));
            Assert.That(input.magnitude, Is.EqualTo(1f).Within(0.001f));
        }

        [Test]
        public void Movement01_GamepadLeftStickPreservesMovementDirection()
        {
            var gamepad = InputSystem.AddDevice<Gamepad>();
            using var move = MovementInput.CreateMove();
            move.Enable();
            Set(gamepad.leftStick, new Vector2(0.75f, -0.5f));

            var input = move.ReadValue<Vector2>();
            Assert.That(input.x, Is.GreaterThan(0.3f));
            Assert.That(input.y, Is.LessThan(-0.2f));
        }

        [Test]
        public void Movement02_SpaceTriggersJumpAction()
        {
            var keyboard = InputSystem.AddDevice<Keyboard>();
            using var jump = MovementInput.CreateJump();
            jump.Enable();
            Press(keyboard.spaceKey);

            Assert.That(jump.IsPressed(), Is.True);
        }

        [Test]
        public void Movement02_GamepadSouthButtonTriggersJumpAction()
        {
            var gamepad = InputSystem.AddDevice<Gamepad>();
            using var jump = MovementInput.CreateJump();
            jump.Enable();
            Press(gamepad.buttonSouth);

            Assert.That(jump.IsPressed(), Is.True);
        }
    }

    public class MovementTests
    {
        private readonly List<Object> resources = new();
        private float previousTimeScale;
        private float previousFixedDeltaTime;
        private Vector3 previousGravity;

        [SetUp]
        public void PrepareSimulation()
        {
            previousTimeScale = Time.timeScale;
            previousFixedDeltaTime = Time.fixedDeltaTime;
            previousGravity = Physics.gravity;
            Time.timeScale = 1f;
            Time.fixedDeltaTime = 0.02f;
            Physics.gravity = new Vector3(0f, -9.81f, 0f);
        }

        [TearDown]
        public void RestoreSimulation()
        {
            for (var index = resources.Count - 1; index >= 0; index--)
            {
                if (resources[index] != null) Object.DestroyImmediate(resources[index]);
            }
            resources.Clear();
            Time.timeScale = previousTimeScale;
            Time.fixedDeltaTime = previousFixedDeltaTime;
            Physics.gravity = previousGravity;
        }

        [UnityTest]
        public IEnumerator Movement01_RightInputMovesSphereRight()
        {
            var sphere = CreateObject("Sliding sphere").AddComponent<SlidingSphere>();
            SetField(sphere, "autoInput", false);
            sphere.SetInput(Vector2.right);
            yield return AdvanceFrames(0.3f);

            Assert.That(sphere.transform.position.x, Is.GreaterThan(0.1f));
            Assert.That(Mathf.Abs(sphere.transform.position.z), Is.LessThan(0.001f));
        }

        [UnityTest]
        public IEnumerator Movement01_DiagonalInputDoesNotExceedMaximumSpeed()
        {
            var sphere = CreateObject("Sliding sphere").AddComponent<SlidingSphere>();
            SetField(sphere, "autoInput", false);
            SetField(sphere, "maxSpeed", 2f);
            SetField(sphere, "maxAcceleration", 100f);
            sphere.SetInput(Vector2.one);
            yield return AdvanceFrames(0.25f);

            Assert.That(sphere.Velocity.magnitude, Is.EqualTo(2f).Within(0.01f));
        }

        [UnityTest]
        public IEnumerator Movement01_EdgeKeepsSphereInsideAndReversesVelocity()
        {
            var sphere = CreateObject("Sliding sphere").AddComponent<SlidingSphere>();
            SetField(sphere, "autoInput", false);
            sphere.transform.position = new Vector3(4.49f, 0.5f, 0f);
            sphere.SetInput(Vector2.right);
            var observedBounce = false;
            var elapsed = 0f;
            while (elapsed < 0.5f && !observedBounce)
            {
                yield return null;
                elapsed += Time.deltaTime;
                Assert.That(sphere.transform.position.x, Is.LessThanOrEqualTo(4.5001f));
                observedBounce = sphere.Velocity.x < -0.001f;
            }

            Assert.That(observedBounce, Is.True, "右端で速度の向きが反転する必要があります。");
        }

        [UnityTest]
        public IEnumerator Movement02_FloorContactCountsAsGrounded()
        {
            CreateFloor(0f);
            var sphere = CreateSphere<PhysicsSphere>(new Vector3(0f, 0.55f, 0f));
            SetField(sphere, "autoInput", false);
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);

            Assert.That(sphere.IsGrounded, Is.True);
        }

        [UnityTest]
        public IEnumerator Movement02_GroundedJumpReachesConfiguredHeight()
        {
            CreateFloor(0f);
            var sphere = CreateSphere<PhysicsSphere>(new Vector3(0f, 0.55f, 0f));
            SetField(sphere, "autoInput", false);
            SetField(sphere, "jumpHeight", 2f);
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);
            Assert.That(sphere.IsGrounded, Is.True, "ジャンプの前に接地している必要があります。");
            var startHeight = sphere.transform.position.y;
            var maximumHeight = startHeight;
            sphere.SetInput(Vector2.zero, true);
            for (var step = 0; step < 70; step++)
            {
                yield return new WaitForFixedUpdate();
                maximumHeight = Mathf.Max(maximumHeight, sphere.GetComponent<Rigidbody>().position.y);
            }

            TestContext.WriteLine($"ジャンプの高さ {maximumHeight - startHeight:F3}、設定 2.000");
            Assert.That(maximumHeight - startHeight, Is.InRange(1.75f, 2.15f));
        }

        [UnityTest]
        public IEnumerator Movement02_NoInputHoldsSphereOnWalkableSlope()
        {
            var normal = CreateFloor(20f);
            var sphere = CreateSphere<PhysicsSphere>(normal * 0.55f);
            SetField(sphere, "autoInput", false);
            SetField(sphere, "maxAcceleration", 100f);
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);
            var start = sphere.GetComponent<Rigidbody>().position;
            yield return AdvancePhysics(50);

            Assert.That(sphere.IsGrounded, Is.True);
            Assert.That(Vector3.ProjectOnPlane(sphere.GetComponent<Rigidbody>().position - start, normal).magnitude,
                Is.LessThan(0.15f));
        }

        [UnityTest]
        public IEnumerator Movement02_SteepSlopeDoesNotCountAsGround()
        {
            var normal = CreateFloor(65f);
            var sphere = CreateSphere<PhysicsSphere>(normal * 0.55f);
            SetField(sphere, "autoInput", false);
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(15);

            Assert.That(sphere.IsGrounded, Is.False);
        }

        [UnityTest]
        public IEnumerator Movement03_RecentGroundContactSnapsAcrossSmallGap()
        {
            CreateFloor(0f);
            var sphere = CreateSphere<SurfaceSphere>(new Vector3(0f, 0.55f, 0f));
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);
            Assert.That(sphere.IsGrounded, Is.True);
            var body = sphere.GetComponent<Rigidbody>();
            body.position = new Vector3(0f, 0.7f, 0f);
            body.linearVelocity = Vector3.up * 0.5f;
            Physics.SyncTransforms();
            yield return AdvancePhysics(2);

            Assert.That(sphere.IsGrounded, Is.True, "足元の地面へ移動方向を合わせる必要があります。");
            Assert.That(body.linearVelocity.y, Is.LessThanOrEqualTo(0.01f));
        }

        [UnityTest]
        public IEnumerator Movement03_JumpIsNotCancelledByGroundSnapping()
        {
            CreateFloor(0f);
            var sphere = CreateSphere<SurfaceSphere>(new Vector3(0f, 0.55f, 0f));
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);
            var startHeight = sphere.GetComponent<Rigidbody>().position.y;
            sphere.SetInput(Vector2.zero, true);
            yield return AdvancePhysics(5);

            Assert.That(sphere.GetComponent<Rigidbody>().position.y, Is.GreaterThan(startHeight + 0.25f));
        }

        [UnityTest]
        public IEnumerator Movement03_StairsLayerAcceptsConfiguredSteeperSurface()
        {
            var normal = CreateFloor(40f, 9);
            var sphere = CreateSphere<SurfaceSphere>(normal * 0.55f);
            SetField(sphere, "maxAcceleration", 100f);
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(20);

            Assert.That(sphere.IsGrounded, Is.True, "階段用レイヤーには階段用の角度を適用します。");
        }

        [UnityTest]
        public IEnumerator Movement03_OpposingSteepContactsSupportSphere()
        {
            CreateFloor(60f);
            CreateFloor(-60f);
            var sphere = CreateSphere<SurfaceSphere>(new Vector3(0f, 1.05f, 0f));
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);

            Assert.That(sphere.IsGrounded, Is.True, "左右の急斜面が一緒に球を支えると接地になります。");
        }

        [UnityTest]
        public IEnumerator Movement03_HighSpeedPreventsGroundSnapping()
        {
            CreateFloor(0f);
            var sphere = CreateSphere<SurfaceSphere>(new Vector3(0f, 0.55f, 0f));
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);
            Assert.That(sphere.IsGrounded, Is.True);
            var body = sphere.GetComponent<Rigidbody>();
            body.position = new Vector3(0f, 0.7f, 0f);
            body.linearVelocity = Vector3.up * 15f;
            Physics.SyncTransforms();
            yield return AdvancePhysics(2);

            Assert.That(sphere.IsGrounded, Is.False, "設定した上限より速い移動には吸着しません。");
        }

        [UnityTest]
        public IEnumerator Movement04_CameraMaintainsDistanceFromFocus()
        {
            var camera = CreateOrbitCamera(out var focus);
            camera.SetInput(Vector2.zero);
            yield return null;
            yield return null;

            Assert.That(Vector3.Distance(camera.transform.position, focus.position), Is.EqualTo(5f).Within(0.01f));
        }

        [UnityTest]
        public IEnumerator Movement04_ManualInputOrbitsAroundFocus()
        {
            var camera = CreateOrbitCamera(out var focus);
            camera.SetInput(Vector2.zero);
            yield return null;
            yield return null;
            var start = camera.transform.position - focus.position;
            camera.SetInput(Vector2.right);
            yield return AdvanceFrames(0.3f);

            var end = camera.transform.position - focus.position;
            Assert.That(Vector3.Angle(start, end), Is.GreaterThan(10f));
            Assert.That(end.magnitude, Is.EqualTo(5f).Within(0.01f));
        }

        [UnityTest]
        public IEnumerator Movement04_LookInputStopsAtConfiguredVerticalAngle()
        {
            var camera = CreateOrbitCamera(out _);
            SetField(camera, "rotationSpeed", 360f);
            camera.SetInput(Vector2.down);
            yield return AdvanceFrames(0.3f);

            Assert.That(Mathf.DeltaAngle(0f, camera.transform.eulerAngles.x),
                Is.EqualTo(60f).Within(0.1f));
        }

        [UnityTest]
        public IEnumerator Movement04_AutomaticRotationTurnsTowardTargetMovement()
        {
            var camera = CreateOrbitCamera(out var focus);
            SetField(camera, "alignDelay", 0f);
            SetField(camera, "alignSmoothRange", 0f);
            camera.SetInput(Vector2.zero);
            yield return null;
            yield return null;
            var elapsed = 0f;
            while (elapsed < 0.5f)
            {
                focus.position += Vector3.right;
                yield return null;
                elapsed += Time.deltaTime;
            }

            Assert.That(Mathf.DeltaAngle(0f, camera.transform.eulerAngles.y), Is.InRange(10f, 90.1f));
        }

        [UnityTest]
        public IEnumerator Movement04_WallPullsCameraInFrontOfObstruction()
        {
            var camera = CreateOrbitCamera(out var focus);
            camera.SetInput(Vector2.zero);
            yield return null;
            yield return null;
            var direction = (camera.transform.position - focus.position).normalized;
            var wall = CreatePrimitive(PrimitiveType.Cube, "Camera obstruction");
            wall.transform.SetPositionAndRotation(focus.position + direction * 2.5f,
                Quaternion.LookRotation(direction));
            wall.transform.localScale = new Vector3(6f, 6f, 0.25f);
            Physics.SyncTransforms();
            yield return null;
            yield return null;

            var distance = Vector3.Distance(camera.transform.position, focus.position);
            Assert.That(distance, Is.InRange(1.5f, 2.8f), "カメラの手前の面を壁より内側へ寄せます。");
            var nearPlaneCenter = camera.transform.position +
                camera.transform.forward * camera.GetComponent<Camera>().nearClipPlane;
            Assert.That(Vector3.Dot(nearPlaneCenter - focus.position, direction),
                Is.LessThanOrEqualTo(2.38f), "描画を始める面が壁の手前で止まる必要があります。");
        }

        [UnityTest]
        public IEnumerator Movement04_ForwardInputFollowsCameraHorizontalDirection()
        {
            CreateFloor(0f);
            var inputSpace = CreateObject("Camera input space").transform;
            inputSpace.rotation = Quaternion.Euler(30f, 90f, 0f);
            var sphere = CreateSphere<CameraRelativeSphere>(new Vector3(0f, 0.55f, 0f));
            SetField(sphere, "inputSpace", inputSpace);
            SetField(sphere, "maxAcceleration", 100f);
            sphere.SetInput(Vector2.zero);
            yield return AdvancePhysics(30);
            var start = sphere.GetComponent<Rigidbody>().position;
            sphere.SetInput(Vector2.up);
            yield return AdvancePhysics(15);

            var displacement = sphere.GetComponent<Rigidbody>().position - start;
            Assert.That(displacement.x, Is.GreaterThan(0.2f));
            Assert.That(Mathf.Abs(displacement.z), Is.LessThan(0.05f));
        }

        private GameObject CreateObject(string name)
        {
            var instance = new GameObject(name);
            resources.Add(instance);
            return instance;
        }

        private GameObject CreatePrimitive(PrimitiveType type, string name)
        {
            var instance = GameObject.CreatePrimitive(type);
            instance.name = name;
            resources.Add(instance);
            return instance;
        }

        private T CreateSphere<T>(Vector3 position) where T : Component
        {
            var instance = CreatePrimitive(PrimitiveType.Sphere, typeof(T).Name);
            instance.layer = 8;
            instance.transform.position = position;
            var body = instance.AddComponent<Rigidbody>();
            body.constraints = RigidbodyConstraints.FreezeRotation;
            body.linearDamping = 0f;
            var material = new PhysicsMaterial("Frictionless test surface")
            {
                staticFriction = 0f,
                dynamicFriction = 0f,
                bounciness = 0f,
                frictionCombine = PhysicsMaterialCombine.Minimum,
                bounceCombine = PhysicsMaterialCombine.Minimum
            };
            resources.Add(material);
            instance.GetComponent<Collider>().sharedMaterial = material;
            return instance.AddComponent<T>();
        }

        private Vector3 CreateFloor(float angle, int layer = 0)
        {
            var floor = CreatePrimitive(PrimitiveType.Cube, "Ground");
            floor.layer = layer;
            var rotation = Quaternion.Euler(0f, 0f, angle);
            var normal = rotation * Vector3.up;
            floor.transform.SetPositionAndRotation(-normal * 0.5f, rotation);
            floor.transform.localScale = new Vector3(40f, 1f, 40f);
            return normal;
        }

        private OrbitCamera CreateOrbitCamera(out Transform focus)
        {
            focus = CreateObject("Camera focus").transform;
            focus.position = Vector3.up;
            var instance = CreateObject("Orbit camera");
            instance.AddComponent<Camera>().nearClipPlane = 0.3f;
            var camera = instance.AddComponent<OrbitCamera>();
            SetField(camera, "focus", focus);
            SetField(camera, "focusRadius", 0f);
            SetField(camera, "distance", 5f);
            return camera;
        }

        private static void SetField(object target, string name, object value)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public
                    | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            Assert.Fail($"教材の設定項目 {target.GetType().Name}.{name} が見つかりません。");
        }

        private static IEnumerator AdvancePhysics(int steps)
        {
            for (var step = 0; step < steps; step++) yield return new WaitForFixedUpdate();
        }

        private static IEnumerator AdvanceFrames(float duration)
        {
            var elapsed = 0f;
            while (elapsed < duration)
            {
                yield return null;
                elapsed += Time.deltaTime;
            }
        }
    }
}
