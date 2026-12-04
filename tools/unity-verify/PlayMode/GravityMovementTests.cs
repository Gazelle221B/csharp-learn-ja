using System.Collections;
using System.Collections.Generic;
using System.Reflection;
using CSharpLearn.Movement;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public class GravityMovementTests
    {
        readonly List<Object> resources = new List<Object>();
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
        }

        [TearDown]
        public void Restore()
        {
            for (int i = resources.Count - 1; i >= 0; i--)
                if (resources[i] != null) Object.DestroyImmediate(resources[i]);
            resources.Clear();
            Physics.gravity = previousGravity;
            Time.timeScale = previousTimeScale;
            Time.fixedDeltaTime = previousFixedDeltaTime;
        }

        [UnityTest]
        public IEnumerator Movement05_UniformGravityFlipChangesUpAndAcceleration()
        {
            var player = Player<GravitySphere>(new Vector3(0f, 10f, 0f));
            SetField(player, "sphericalGravity", false);
            player.SetInput(Vector2.zero);
            yield return Advance(3);
            Assert.That(Vector3.Dot(player.UpAxis, Vector3.up), Is.GreaterThan(0.999f));
            var body = player.GetComponent<Rigidbody>();
            body.linearVelocity = Vector3.zero;
            Physics.gravity = Vector3.right * 9.81f;
            yield return Advance(5);
            Assert.That(Vector3.Dot(player.UpAxis, Vector3.left), Is.GreaterThan(0.999f));
            Assert.That(body.linearVelocity.x, Is.GreaterThan(0.7f));
        }

        [UnityTest]
        public IEnumerator Movement05_RadialGravityKeepsWalkerOnOppositeHemisphere()
        {
            Planet();
            var player = Player<GravitySphere>(Vector3.up * 10.5f);
            var input = Create("Input space").transform;
            SetField(player, "inputSpace", input);
            SetField(player, "maxSpeed", 5f);
            player.SetInput(Vector2.up);
            for (int i = 0; i < 230; i++)
            {
                Vector3 radial = player.transform.position.normalized;
                input.rotation = Quaternion.LookRotation(Vector3.Cross(Vector3.right, radial), radial);
                yield return new WaitForFixedUpdate();
            }
            Vector3 position = player.GetComponent<Rigidbody>().position;
            Assert.That(position.y, Is.LessThan(-2f));
            Assert.That(position.magnitude, Is.InRange(10.35f, 10.8f));
            Assert.That(player.IsGrounded, Is.True);
        }

        [UnityTest]
        public IEnumerator Movement05_JumpOnPlanetMovesAwayFromCenter()
        {
            Planet();
            var player = Player<GravitySphere>(Vector3.up * 10.5f);
            player.SetInput(Vector2.zero);
            yield return Advance(30);
            Assert.That(player.IsGrounded, Is.True);
            player.SetInput(Vector2.zero, true);
            yield return Advance(10);
            Assert.That(player.GetComponent<Rigidbody>().position.magnitude, Is.GreaterThan(11.2f));
            Assert.That(player.IsGrounded, Is.False);
        }

        [UnityTest]
        public IEnumerator Movement05_CustomGravityBodiesFallEquallyDespiteMass()
        {
            var light = FallingBody(new Vector3(0f, 8f, 0f), 1f);
            var heavy = FallingBody(new Vector3(0f, 0f, 8f), 20f);
            yield return Advance(10);
            Assert.That(light.linearVelocity.y, Is.LessThan(-1.5f));
            Assert.That(heavy.linearVelocity.z, Is.LessThan(-1.5f));
            Assert.That(light.linearVelocity.magnitude,
                Is.EqualTo(heavy.linearVelocity.magnitude).Within(0.02f));
        }

        [UnityTest]
        public IEnumerator Movement05_CameraAlignsOrbitWithRadialUp()
        {
            var focus = Create("Camera focus").transform;
            focus.position = Vector3.right * 10f;
            var instance = Create("Gravity camera");
            instance.AddComponent<Camera>();
            var camera = instance.AddComponent<GravityOrbitCamera>();
            SetField(camera, "focus", focus);
            SetField(camera, "focusRadius", 0f);
            SetField(camera, "orbitAngles", Vector2.zero);
            camera.SetInput(Vector2.zero);
            yield return null;
            yield return null;
            Assert.That(Vector3.Dot(camera.transform.up, Vector3.right), Is.GreaterThan(0.999f));
            Assert.That(Vector3.Distance(camera.transform.position, focus.position), Is.EqualTo(5f).Within(0.01f));
        }

        [Test]
        public void Movement06_SourceLifecycleAddsAndRemovesSummedGravity()
        {
            var first = Create("First source").AddComponent<GravitySource>();
            var second = Create("Second source").AddComponent<GravitySource>();
            AssertVector(ComplexGravity.GetGravity(Vector3.zero), Physics.gravity * 2f);
            second.enabled = false;
            AssertVector(ComplexGravity.GetGravity(Vector3.zero), Physics.gravity);
            second.enabled = true;
            first.enabled = false;
            AssertVector(ComplexGravity.GetGravity(Vector3.zero), Physics.gravity);
            second.enabled = false;
            AssertVector(ComplexGravity.GetGravity(Vector3.zero), Vector3.zero);
        }

        [Test]
        public void Movement06_RotatedPlaneFallsOffOnlyAboveItsSurface()
        {
            var plane = Create("Plane source").AddComponent<GravityPlane>();
            plane.transform.rotation = Quaternion.Euler(0f, 0f, -90f);
            SetField(plane, "gravity", 10f);
            SetField(plane, "range", 4f);
            AssertVector(plane.GetGravity(Vector3.left), Vector3.left * 10f);
            AssertVector(plane.GetGravity(Vector3.right * 2f), Vector3.left * 5f);
            AssertVector(plane.GetGravity(Vector3.right * 5f), Vector3.zero);
        }

        [Test]
        public void Movement06_SphericalSourceHasInnerAndOuterFalloff()
        {
            var source = Create("Sphere source").AddComponent<GravitySphereSource>();
            SetField(source, "gravity", 10f);
            SetField(source, "innerFalloffRadius", 1f);
            SetField(source, "innerRadius", 3f);
            SetField(source, "outerRadius", 5f);
            SetField(source, "outerFalloffRadius", 9f);
            source.SendMessage("OnValidate");
            AssertVector(source.GetGravity(Vector3.right * 0.5f), Vector3.zero);
            AssertVector(source.GetGravity(Vector3.right * 2f), Vector3.left * 5f);
            AssertVector(source.GetGravity(Vector3.right * 4f), Vector3.left * 10f);
            AssertVector(source.GetGravity(Vector3.right * 7f), Vector3.left * 5f);
            AssertVector(source.GetGravity(Vector3.right * 10f), Vector3.zero);
        }

        [Test]
        public void Movement06_SphericalSourceWithoutInnerFalloffHasNoGravityAtCenter()
        {
            var source = Create("Sphere source at center").AddComponent<GravitySphereSource>();
            SetField(source, "gravity", 10f);
            SetField(source, "innerFalloffRadius", 0f);
            SetField(source, "innerRadius", 3f);
            source.SendMessage("OnValidate");
            AssertVector(source.GetGravity(Vector3.zero), Vector3.zero);
            AssertVector(source.GetGravity(Vector3.right * 1.5f), Vector3.left * 5f);
        }

        [Test]
        public void Movement06_BoxUsesNearestFaceInsideAndRoundedCornerOutside()
        {
            var box = Create("Box source").AddComponent<GravityBox>();
            SetField(box, "gravity", 10f);
            SetField(box, "boundaryDistance", Vector3.one * 3f);
            SetField(box, "innerDistance", 1f);
            SetField(box, "innerFalloffDistance", 2f);
            SetField(box, "outerDistance", 2f);
            SetField(box, "outerFalloffDistance", 4f);
            box.SendMessage("OnValidate");
            AssertVector(box.GetGravity(new Vector3(2.5f, 0f, 0f)), Vector3.left * 10f);
            AssertVector(box.GetGravity(Vector3.zero), Vector3.zero);
            AssertVector(box.GetGravity(new Vector3(4f, 4f, 3f)), new Vector3(-1f, -1f, 0f).normalized * 10f);
            box.transform.rotation = Quaternion.Euler(0f, 0f, 90f);
            AssertVector(box.GetGravity(Vector3.up * 4f), Vector3.down * 10f);
            AssertVector(box.GetGravity(Vector3.up * 8f), Vector3.zero);
        }

        [UnityTest]
        public IEnumerator Movement06_RegisteredPlanetSupportsWalkingAcrossEquator()
        {
            Planet();
            var source = Create("Planet source").AddComponent<GravitySphereSource>();
            SetField(source, "outerRadius", 15f);
            SetField(source, "outerFalloffRadius", 20f);
            source.SendMessage("OnValidate");
            var player = Player<ComplexGravitySphere>(Vector3.up * 10.5f);
            var input = Create("Input space").transform;
            SetField(player, "inputSpace", input);
            SetField(player, "maxSpeed", 5f);
            player.SetInput(Vector2.up);
            for (int i = 0; i < 230; i++)
            {
                Vector3 radial = player.transform.position.normalized;
                input.rotation = Quaternion.LookRotation(Vector3.Cross(Vector3.right, radial), radial);
                yield return new WaitForFixedUpdate();
            }
            Vector3 position = player.GetComponent<Rigidbody>().position;
            Assert.That(position.y, Is.LessThan(-2f));
            Assert.That(position.magnitude, Is.InRange(10.35f, 10.8f));
            Assert.That(player.IsGrounded, Is.True);
        }

        GameObject Create(string name)
        {
            var instance = new GameObject(name);
            resources.Add(instance);
            return instance;
        }

        void Planet()
        {
            var planet = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            resources.Add(planet);
            planet.name = "Planet radius 10";
            planet.transform.localScale = Vector3.one * 20f;
        }

        T Player<T>(Vector3 position) where T : GravitySphere
        {
            var instance = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            resources.Add(instance);
            instance.layer = 8;
            instance.transform.position = position;
            var body = instance.AddComponent<Rigidbody>();
            body.constraints = RigidbodyConstraints.FreezeRotation;
            body.linearDamping = 0f;
            var material = new PhysicsMaterial("Frictionless test")
            {
                staticFriction = 0f, dynamicFriction = 0f, bounciness = 0f,
                frictionCombine = PhysicsMaterialCombine.Minimum,
                bounceCombine = PhysicsMaterialCombine.Minimum
            };
            resources.Add(material);
            instance.GetComponent<Collider>().sharedMaterial = material;
            return instance.AddComponent<T>();
        }

        Rigidbody FallingBody(Vector3 position, float mass)
        {
            var instance = Create("Falling body");
            instance.transform.position = position;
            var body = instance.AddComponent<Rigidbody>();
            body.mass = mass;
            body.linearDamping = 0f;
            instance.AddComponent<CustomGravityRigidbody>();
            return body;
        }

        static IEnumerator Advance(int steps)
        {
            for (int i = 0; i < steps; i++) yield return new WaitForFixedUpdate();
        }

        static void AssertVector(Vector3 actual, Vector3 expected)
        {
            Assert.That(Vector3.Distance(actual, expected), Is.LessThan(0.001f));
        }

        static void SetField(object target, string name, object value)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            Assert.Fail("Missing lesson field " + name);
        }
    }
}
