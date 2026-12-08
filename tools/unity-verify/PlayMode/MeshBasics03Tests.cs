using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using C = CSharpLearn.MeshBasics.CubeSphere;

namespace UnityVerify
{
    public sealed class MeshBasics03Tests
    {
        GameObject owner;

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
        }

        C.CubeSphere Sphere(int size = 10, float radius = 1f)
        {
            owner = new GameObject("Mesh Basics 03 test");
            var sphere = owner.AddComponent<C.CubeSphere>();
            sphere.gridSize = size;
            sphere.radius = radius;
            sphere.Generate();
            return sphere;
        }

        [Test]
        public void MB03_外殻頂点と三面の索引数が分割数の公式に一致する()
        {
            var sphere = Sphere();
            foreach (int size in new[] { 1, 2, 10, 20 })
            {
                sphere.gridSize = size;
                sphere.Generate();
                int interior = size - 1;
                Assert.That(sphere.Mesh.vertexCount, Is.EqualTo(8 + interior * 12 + interior * interior * 6));
                Assert.That(sphere.Mesh.subMeshCount, Is.EqualTo(3));
                CollectionAssert.AreEqual(new[] { 12 * size * size, 12 * size * size, 12 * size * size },
                    Enumerable.Range(0, 3).Select(i => sphere.Mesh.GetTriangles(i).Length));
                Assert.That(sphere.Mesh.triangles.Length, Is.EqualTo(36 * size * size));
            }
        }

        [Test]
        public void MB03_全頂点が指定半径上にあり外向き単位法線と整数cubeUVを持つ()
        {
            const int size = 10;
            const float radius = 2.3f;
            Mesh mesh = Sphere(size, radius).Mesh;
            Vector3[] vertices = mesh.vertices;
            Vector3[] normals = mesh.normals;
            Color32[] coordinates = mesh.colors32;
            Assert.That(coordinates.Select(p => new Vector3Int(p.r, p.g, p.b)).Distinct().Count(), Is.EqualTo(vertices.Length));
            for (int i = 0; i < vertices.Length; i++)
            {
                Assert.That(vertices[i].magnitude, Is.EqualTo(radius).Within(0.00001f));
                Assert.That(normals[i].magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(Vector3.Dot(vertices[i].normalized, normals[i]), Is.GreaterThan(0.99999f));
                Color32 p = coordinates[i];
                Assert.That(p.r, Is.InRange(0, size));
                Assert.That(p.g, Is.InRange(0, size));
                Assert.That(p.b, Is.InRange(0, size));
                Assert.That(p.a, Is.Zero);
                Assert.That(p.r == 0 || p.r == size || p.g == 0 || p.g == size || p.b == 0 || p.b == size, Is.True);
                Vector3 v = new Vector3(p.r, p.g, p.b) * 2f / size - Vector3.one;
                Assert.That(Vector3.Distance(vertices[i], Map(v) * radius), Is.LessThan(0.00001f));
            }
        }

        [Test]
        public void MB03_解析写像は単純正規化より面中心と角セルの面積差を減らす()
        {
            C.CubeSphereScene mappedScene = C.CubeSphereScene.Create(20, 1f, false);
            C.CubeSphereScene normalizedScene = null;
            owner = mappedScene.gameObject;
            try
            {
                normalizedScene = C.CubeSphereScene.Create(20, 1f, true);
                Assert.That(mappedScene.Sphere.useNormalizedMapping, Is.False);
                Assert.That(normalizedScene.Sphere.useNormalizedMapping, Is.True);
                Mesh mappedMesh = mappedScene.Sphere.Mesh;
                Mesh normalizedMesh = normalizedScene.Sphere.Mesh;
                Vector3[] mappedVertices = mappedMesh.vertices;
                Color32[] mappedCoordinates = mappedMesh.colors32;
                Vector3[] normalizedVertices = normalizedMesh.vertices;
                Color32[] normalizedCoordinates = normalizedMesh.colors32;
                Vector3 Actual(int x, int y) => mappedVertices[System.Array.FindIndex(mappedCoordinates, p => p.r == x && p.g == y && p.b == 20)];
                Vector3 Normalized(int x, int y) => normalizedVertices[System.Array.FindIndex(normalizedCoordinates, p => p.r == x && p.g == y && p.b == 20)];
                float mappedRatio = CellArea(Actual, 10, 10) / CellArea(Actual, 0, 0);
                float normalizedRatio = CellArea(Normalized, 10, 10) / CellArea(Normalized, 0, 0);
                TestContext.WriteLine($"center/corner cell area: normalized={normalizedRatio:F4}, analytical={mappedRatio:F4}");
                Assert.That(normalizedRatio, Is.GreaterThan(4f));
                Assert.That(Mathf.Abs(mappedRatio - 1f), Is.LessThan(Mathf.Abs(normalizedRatio - 1f) * 0.25f));
            }
            finally
            {
                if (normalizedScene != null) Object.DestroyImmediate(normalizedScene.gameObject);
            }
        }

        [Test]
        public void MB03_SphereColliderの中心と半径が再生成後も球に一致する()
        {
            var sphere = Sphere(12, 1.7f);
            sphere.Generate();
            var colliders = owner.GetComponents<SphereCollider>();
            Assert.That(colliders.Length, Is.EqualTo(1));
            Assert.That(colliders[0].center, Is.EqualTo(Vector3.zero));
            Assert.That(colliders[0].radius, Is.EqualTo(1.7f));
            Physics.SyncTransforms();
            Assert.That(Vector3.Distance(colliders[0].ClosestPoint(Vector3.forward * 3f), Vector3.forward * 1.7f), Is.LessThan(0.0001f));
        }

        [UnityTest]
        public IEnumerator MB03_URP実描画で青橙緑のサブメッシュが見える()
        {
            var scene = C.CubeSphereScene.Create();
            owner = scene.gameObject;
            var target = new RenderTexture(192, 192, 24);
            var image = new Texture2D(192, 192, TextureFormat.RGB24, false);
            scene.ViewCamera.targetTexture = target;
            try
            {
                foreach (Material material in scene.Materials) Assert.That(material.shader.isSupported, Is.True);
                for (int frame = 0; frame < 5; frame++) yield return null;
                RenderTexture previous = RenderTexture.active;
                try
                {
                    RenderTexture.active = target;
                    image.ReadPixels(new Rect(0, 0, 192, 192), 0, 0);
                    image.Apply();
                }
                finally { RenderTexture.active = previous; }
                Color[] pixels = image.GetPixels();
                Assert.That(pixels.Count(p => p.b > p.r * 1.5f && p.b > p.g * 1.2f && p.b > 0.2f), Is.GreaterThan(100));
                Assert.That(pixels.Count(p => p.r > p.g * 1.5f && p.r > p.b * 1.5f && p.r > 0.2f), Is.GreaterThan(100));
                Assert.That(pixels.Count(p => p.g > p.r * 1.5f && p.g > p.b * 1.2f && p.g > 0.2f), Is.GreaterThan(100));
            }
            finally
            {
                scene.ViewCamera.targetTexture = null;
                Object.DestroyImmediate(target);
                Object.DestroyImmediate(image);
            }
        }

        [Test]
        public void MB03_通常Awakeが球を生成し分割数ゼロを一へ保護する()
        {
            var sphere = Sphere(0);
            Assert.That(sphere.gridSize, Is.EqualTo(1));
            Assert.That(sphere.Mesh.vertexCount, Is.EqualTo(8));
            Object.DestroyImmediate(owner);
            owner = new GameObject("Mesh Basics 03 Awake");
            var scene = owner.AddComponent<C.CubeSphereScene>();
            Assert.That(scene.Sphere.Mesh.vertexCount, Is.GreaterThan(8));
            Assert.That(scene.Materials.Length, Is.EqualTo(3));
        }

        static float CellArea(System.Func<int, int, Vector3> point, int x, int y)
        {
            Vector3 a = point(x, y), b = point(x + 1, y), c = point(x, y + 1), d = point(x + 1, y + 1);
            return (Vector3.Cross(b - a, c - a).magnitude + Vector3.Cross(c - d, b - d).magnitude) * 0.5f;
        }

        static Vector3 Map(Vector3 v)
        {
            float x2 = v.x * v.x, y2 = v.y * v.y, z2 = v.z * v.z;
            return new Vector3(
                v.x * Mathf.Sqrt(1f - y2 / 2f - z2 / 2f + y2 * z2 / 3f),
                v.y * Mathf.Sqrt(1f - x2 / 2f - z2 / 2f + x2 * z2 / 3f),
                v.z * Mathf.Sqrt(1f - x2 / 2f - y2 / 2f + x2 * y2 / 3f));
        }
    }
}
