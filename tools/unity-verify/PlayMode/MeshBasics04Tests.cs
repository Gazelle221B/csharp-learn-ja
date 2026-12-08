using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using D = CSharpLearn.MeshBasics.MeshDeformation;

namespace UnityVerify
{
    public sealed class MeshBasics04Tests : InputTestFixture
    {
        GameObject owner;

        [TearDown]
        public override void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            base.TearDown();
        }

        D.MeshDeformer Deformer(float scale = 1f, float radius = 1f)
        {
            if (owner == null) owner = new GameObject("Mesh Basics 04 test");
            var sphereObject = new GameObject("Deforming Sphere");
            sphereObject.transform.SetParent(owner.transform, false);
            sphereObject.transform.localScale = Vector3.one * scale;
            var sphere = sphereObject.AddComponent<D.CubeSphere>();
            sphere.gridSize = 20;
            sphere.radius = radius;
            sphere.Generate();
            var deformer = sphereObject.AddComponent<D.MeshDeformer>();
            deformer.enabled = false;
            return deformer;
        }

        static Mesh Mesh(D.MeshDeformer deformer) => deformer.GetComponent<MeshFilter>().mesh;

        [Test]
        public void MB04_作用点に近い頂点は逆二乗減衰どおり大きく凹む()
        {
            D.MeshDeformer deformer = Deformer();
            deformer.springForce = deformer.damping = 0f;
            Vector3[] before = Mesh(deformer).vertices;
            int near = Closest(before, Vector3.back);
            int far = Closest(before, Vector3.forward);
            Vector3 point = Vector3.back * 1.1f;
            deformer.AddDeformingForce(point, 10f, 0.1f);
            deformer.Step(0.1f);
            Vector3[] after = Mesh(deformer).vertices;
            float nearDistance = Vector3.Distance(before[near], after[near]);
            float farDistance = Vector3.Distance(before[far], after[far]);
            Assert.That(nearDistance, Is.EqualTo(0.1f / (1f + (before[near] - point).sqrMagnitude)).Within(0.00001f));
            Assert.That(farDistance, Is.EqualTo(0.1f / (1f + (before[far] - point).sqrMagnitude)).Within(0.00001f));
            Assert.That(nearDistance, Is.GreaterThan(farDistance * 4f));
            Assert.That(Vector3.Dot(after[near] - before[near], -before[near]), Is.GreaterThan(0f));
        }

        [Test]
        public void MB04_バネと減衰で元形状を越えて反発した後に収束する()
        {
            D.MeshDeformer deformer = Deformer();
            Vector3[] original = Mesh(deformer).vertices;
            int front = Closest(original, Vector3.back);
            deformer.AddDeformingForce(Vector3.back * 1.1f, 10f, 0.1f);
            float greatestDent = 0f;
            bool rebounded = false;
            for (int step = 0; step < 500; step++)
            {
                deformer.Step(0.02f);
                float signedDent = Vector3.Dot(Mesh(deformer).vertices[front] - original[front], Vector3.forward);
                greatestDent = Mathf.Max(greatestDent, signedDent);
                if (signedDent < -0.0001f) rebounded = true;
            }
            Assert.That(greatestDent, Is.GreaterThan(0.05f));
            Assert.That(rebounded, Is.True);
            Assert.That(Vector3.Distance(Mesh(deformer).vertices[front], original[front]), Is.LessThan(greatestDent * 0.001f));
        }

        [Test]
        public void MB04_大きなdeltaTimeでも減衰係数が反転せず有限の形状を保つ()
        {
            D.MeshDeformer deformer = Deformer();
            deformer.AddDeformingForce(Vector3.back * 1.1f, 10f, 0.1f);
            deformer.Step(0.02f);
            Vector3[] beforeHitch = Mesh(deformer).vertices;
            foreach (float deltaTime in new[] { 0.5f, 1f, 10f })
            {
                deformer.Step(deltaTime);
                Vector3[] after = Mesh(deformer).vertices;
                for (int i = 0; i < after.Length; i++)
                {
                    Assert.That(float.IsNaN(after[i].x) || float.IsInfinity(after[i].x), Is.False);
                    Assert.That(float.IsNaN(after[i].y) || float.IsInfinity(after[i].y), Is.False);
                    Assert.That(float.IsNaN(after[i].z) || float.IsInfinity(after[i].z), Is.False);
                    Assert.That(Vector3.Distance(after[i], beforeHitch[i]), Is.LessThan(0.000001f));
                }
            }
        }

        [Test]
        public void MB04_二倍スケールでも同じワールド形状への力は同じ距離だけ動かす()
        {
            D.MeshDeformer normal = Deformer();
            D.MeshDeformer doubled = Deformer(2f, 0.5f);
            D.MeshDeformer mirrored = Deformer(-1f, 1f);
            Vector3[] normalBefore = Mesh(normal).vertices;
            Vector3[] doubledBefore = Mesh(doubled).vertices;
            Vector3[] mirroredBefore = Mesh(mirrored).vertices;
            Vector3 point = Vector3.back * 1.1f;
            normal.AddDeformingForce(point, 10f, 0.1f);
            doubled.AddDeformingForce(point, 10f, 0.1f);
            mirrored.AddDeformingForce(point, 10f, 0.1f);
            for (int step = 0; step < 10; step++)
            {
                normal.Step(1f / 60f);
                doubled.Step(1f / 60f);
                mirrored.Step(1f / 60f);
            }
            Vector3[] normalAfter = Mesh(normal).vertices;
            Vector3[] doubledAfter = Mesh(doubled).vertices;
            Vector3[] mirroredAfter = Mesh(mirrored).vertices;
            float maxWorldShift = 0f;
            float maxMirroredShift = 0f;
            for (int i = 0; i < normalAfter.Length; i++)
            {
                Vector3 worldNormal = normal.transform.TransformVector(normalAfter[i] - normalBefore[i]);
                Vector3 worldDoubled = doubled.transform.TransformVector(doubledAfter[i] - doubledBefore[i]);
                Vector3 worldMirrored = mirrored.transform.TransformVector(mirroredAfter[i] - mirroredBefore[i]);
                maxWorldShift = Mathf.Max(maxWorldShift, worldNormal.magnitude);
                maxMirroredShift = Mathf.Max(maxMirroredShift, worldMirrored.magnitude);
                Assert.That(Vector3.Distance(worldNormal, worldDoubled), Is.LessThan(0.0001f));
            }
            Assert.That(maxWorldShift, Is.GreaterThan(0.01f));
            Assert.That(mirrored.UniformScale, Is.EqualTo(1f).Within(0.0001f));
            Assert.That(maxMirroredShift, Is.EqualTo(maxWorldShift).Within(0.0001f));
        }

        [Test]
        public void MB04_凹みの周辺では再計算法線が初期の外向き法線から傾く()
        {
            D.MeshDeformer deformer = Deformer();
            deformer.springForce = deformer.damping = 0f;
            Vector3[] before = Mesh(deformer).normals;
            deformer.AddDeformingForce(new Vector3(0.2f, 0.15f, -1.1f), 25f, 0.15f);
            deformer.Step(0.15f);
            Vector3[] after = Mesh(deformer).normals;
            Vector3[] positions = Mesh(deformer).vertices;
            float greatestTilt = 0f;
            for (int i = 0; i < after.Length; i++)
            {
                Assert.That(after[i].magnitude, Is.EqualTo(1f).Within(0.0001f));
                if (positions[i].z < -0.5f) greatestTilt = Mathf.Max(greatestTilt, Vector3.Angle(before[i], after[i]));
            }
            Assert.That(greatestTilt, Is.GreaterThan(5f));
        }

        [UnityTest]
        public IEnumerator MB04_Mouse押下が実レイ命中と外向きoffsetで球を凹ませURPに描画する()
        {
            var scene = D.MeshDeformationScene.Create();
            owner = scene.gameObject;
            scene.Deformer.enabled = false;
            scene.Input.enabled = false;
            var mouse = InputSystem.AddDevice<Mouse>();
            var target = new RenderTexture(192, 192, 24);
            var image = new Texture2D(192, 192, TextureFormat.RGB24, false);
            scene.ViewCamera.targetTexture = target;
            try
            {
                for (int frame = 0; frame < 5; frame++) yield return null;
                Vector2 screenPosition = scene.ViewCamera.WorldToScreenPoint(scene.Sphere.transform.position);
                Physics.SyncTransforms();
                Ray ray = scene.ViewCamera.ScreenPointToRay(screenPosition);
                Assert.That(Physics.Raycast(ray, out RaycastHit hit), Is.True);
                Assert.That(hit.collider.GetComponent<D.MeshDeformer>(), Is.SameAs(scene.Deformer));
                Vector3[] before = Mesh(scene.Deformer).vertices;
                int closest = Closest(before, scene.Sphere.transform.InverseTransformPoint(hit.point));
                Set(mouse.position, screenPosition);
                Press(mouse.leftButton);
                yield return null;
                Assert.That(Mouse.current.leftButton.isPressed, Is.True);
                scene.Input.HandleInput();
                Vector3 mouseVelocity = scene.Deformer.VertexVelocities[closest];
                Assert.That(mouseVelocity.sqrMagnitude, Is.GreaterThan(0f));
                Assert.That(Vector3.Dot(scene.Sphere.transform.TransformVector(mouseVelocity), -hit.normal), Is.GreaterThan(0f));
                Release(mouse.leftButton);
                yield return null;
                Assert.That(scene.Input.TryApplyInputAt(screenPosition, 0.05f), Is.True);
                scene.Deformer.Step(0.05f);
                Vector3 delta = Mesh(scene.Deformer).vertices[closest] - before[closest];
                Assert.That(Vector3.Dot(scene.Sphere.transform.TransformVector(delta), -hit.normal), Is.GreaterThan(0.0001f));
                for (int frame = 0; frame < 3; frame++) yield return null;
                RenderTexture previous = RenderTexture.active;
                try
                {
                    RenderTexture.active = target;
                    image.ReadPixels(new Rect(0, 0, 192, 192), 0, 0);
                    image.Apply();
                }
                finally { RenderTexture.active = previous; }
                Assert.That(image.GetPixels().Count(p => Mathf.Max(p.r, Mathf.Max(p.g, p.b)) > 0.25f), Is.GreaterThan(1000));
            }
            finally
            {
                scene.ViewCamera.targetTexture = null;
                Object.DestroyImmediate(target);
                Object.DestroyImmediate(image);
            }
        }

        static int Closest(Vector3[] vertices, Vector3 point)
        {
            int nearest = 0;
            for (int i = 1; i < vertices.Length; i++)
                if ((vertices[i] - point).sqrMagnitude < (vertices[nearest] - point).sqrMagnitude) nearest = i;
            return nearest;
        }
    }
}
