using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using Sphere09 = CSharpLearn.ProceduralMeshes.Lesson09.ProceduralMesh;
using Sphere10 = CSharpLearn.ProceduralMeshes.Lesson10.ProceduralMesh;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        static void AssertSphere910Faces(Mesh mesh, int[] indices)
        {
            Vector3[] points = mesh.vertices;
            foreach (int index in indices) Assert.That(index, Is.InRange(0, points.Length - 1));
            for (int i = 0; i < indices.Length; i += 3)
            {
                Vector3 a = points[indices[i]], b = points[indices[i + 1]], c = points[indices[i + 2]];
                Assert.That(Vector3.Dot(Vector3.Cross(b - a, c - a), a + b + c), Is.GreaterThan(0f));
            }
        }

        [Test]
        public void PM09_解像度1と4と50の頂点数と三角形数が正しい()
        {
            foreach (int r in new[] { 1, 4, 50 })
            {
                Mesh mesh = OwnMesh(Sphere09.Build(r));
                Assert.That(mesh.vertexCount, Is.EqualTo(4 * r * r + 2 * r + 7));
                Assert.That(mesh.triangles.Length, Is.EqualTo(24 * r * r));
                Assert.That(mesh.indexFormat, Is.EqualTo(IndexFormat.UInt16));
            }
        }

        [Test]
        public void PM09_索引の順と外向きの面を保ち逆転させると失敗する()
        {
            Mesh smallest = OwnMesh(Sphere09.Build(1));
            CollectionAssert.AreEqual(new[] { 9, 0, 8, 9, 8, 4 }, smallest.triangles.Take(6));
            foreach (int r in new[] { 1, 2, 7, 50 })
            {
                Mesh mesh = OwnMesh(Sphere09.Build(r));
                AssertSphere910Faces(mesh, mesh.triangles);
            }
            int[] reversed = smallest.triangles;
            (reversed[1], reversed[2]) = (reversed[2], reversed[1]);
            Assert.Throws<AssertionException>(() => AssertSphere910Faces(smallest, reversed));
        }

        [Test]
        public void PM09_継ぎ目は等角度で並びUVの両端が一致する()
        {
            const int r = 5;
            Mesh mesh = OwnMesh(Sphere09.Build(r));
            Vector3[] positions = mesh.vertices;
            Vector2[] uv = mesh.uv;
            for (int v = 1; v < 2 * r; v++)
            {
                float angle = Mathf.PI + Mathf.PI * v / (2 * r);
                Vector3 expected = new Vector3(0f, Mathf.Cos(angle), Mathf.Sin(angle));
                Assert.That(Vector3.Distance(positions[v + 7], expected), Is.LessThan(0.00001f));
                Assert.That(uv[v + 7].x, Is.Zero);
                Assert.That(uv[v + 7].y, Is.EqualTo((float)v / (2 * r)).Within(0.000001f));
                int other = Array.FindIndex(positions, 2 * r + 7,
                    p => Vector3.Distance(p, expected) < 0.00001f);
                Assert.That(other, Is.GreaterThanOrEqualTo(0));
                Assert.That(uv[other].x, Is.EqualTo(1f));
                Assert.That(uv[other].y, Is.EqualTo(uv[v + 7].y).Within(0.00001f));
            }
        }

        [Test]
        public void PM09_面の内側は大円の等角度補間になる()
        {
            const int r = 6;
            Mesh mesh = OwnMesh(Sphere09.Build(r));
            // 同じ h=3 の列。端点間の角度を三等分する。
            Vector3 right = new Vector3(Mathf.Sin(Mathf.PI / 4f), -Mathf.Cos(Mathf.PI / 4f), 0f);
            Vector3 left = new Vector3(0f, right.y, -right.x);
            float fullAngle = Vector3.Angle(right, left);
            for (int v = 1; v < 3; v++)
            {
                int u = 3 - v;
                int index = r * (u - 1 + 2) + 7 + v;
                Vector3 actual = mesh.vertices[index];
                Assert.That(Vector3.Angle(right, actual), Is.EqualTo(fullAngle * v / 3f).Within(0.0001f));
                Assert.That(Mathf.Abs(Vector3.Dot(Vector3.Cross(right, left).normalized, actual)), Is.LessThan(0.00001f));
            }
        }

        [Test]
        public void PM09_UVは丸め誤差で範囲外の高さでも有限になる()
        {
            var getTexCoord = typeof(CSharpLearn.ProceduralMeshes.Lesson09.GeoOctasphere)
                .GetMethod("GetTexCoord", System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.NonPublic);
            Assert.That(getTexCoord, Is.Not.Null);
            foreach (float y in new[] { -1.0000001f, 1.0000001f })
            {
                var uv = (Unity.Mathematics.float2)getTexCoord.Invoke(null,
                    new object[] { new Unity.Mathematics.float3(0f, y, 0f) });
                float expected = y < 0f ? 0f : 1f;
                Assert.That(Unity.Mathematics.math.all(Unity.Mathematics.math.isfinite(uv)), Is.True);
                Assert.That(uv.y, Is.EqualTo(expected));
            }
        }

        [Test]
        public void PM09_単位球の法線接線UVと境界が正しい()
        {
            Mesh mesh = OwnMesh(Sphere09.Build(9));
            Vector3[] positions = mesh.vertices, normals = mesh.normals;
            Vector4[] tangents = mesh.tangents;
            Vector2[] uv = mesh.uv;
            for (int i = 0; i < mesh.vertexCount; i++)
            {
                Assert.That(positions[i].magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(Vector3.Distance(normals[i], positions[i]), Is.LessThan(0.00001f));
                Assert.That(((Vector3)tangents[i]).magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(Vector3.Dot(normals[i], tangents[i]), Is.EqualTo(0f).Within(0.00001f));
                Assert.That(tangents[i].w, Is.EqualTo(-1f));
                Assert.That(uv[i].x, Is.InRange(0f, 1f));
                Assert.That(uv[i].y, Is.EqualTo(Mathf.Asin(Mathf.Clamp(positions[i].y, -1f, 1f)) / Mathf.PI + 0.5f).Within(0.00001f));
            }
            Assert.That(mesh.bounds.size, Is.EqualTo(Vector3.one * 2));
            AssertContainsVertices(mesh);
        }

        [UnityTest]
        public IEnumerator PM09_通常更新で生成と交換を行い不正な解像度を断る()
        {
            var component = CreateObject("PM09").AddComponent<Sphere09>();
            yield return null;
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(13));
            Assert.That(component.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(component.Mesh));
            Mesh previous = component.Mesh;
            component.Resolution = 3;
            component.GenerateMesh();
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(49));
            yield return null;
            Assert.That(previous == null, Is.True);
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere09.Build(0));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere09.Build(51));
        }

        [Test]
        public void PM10_両方式の解像度1と4と50の頂点数と面数が正しい()
        {
            foreach (bool geo in new[] { false, true })
                foreach (int r in new[] { 1, 4, 50 })
                {
                    Mesh mesh = OwnMesh(Sphere10.Build(r, geo));
                    Assert.That(mesh.vertexCount, Is.EqualTo(10 * r * r + 2));
                    Assert.That(mesh.triangles.Length, Is.EqualTo(60 * r * r));
                    Assert.That(mesh.indexFormat, Is.EqualTo(IndexFormat.UInt16));
                }
        }

        [Test]
        public void PM10_五本の帯の索引は外向きで逆転を検出する()
        {
            foreach (bool geo in new[] { false, true })
                foreach (int r in new[] { 1, 2, 7, 50 })
                {
                    Mesh mesh = OwnMesh(Sphere10.Build(r, geo));
                    AssertSphere910Faces(mesh, mesh.triangles);
                }
            Mesh smallest = OwnMesh(Sphere10.Build(1));
            CollectionAssert.AreEqual(new[] { 2, 0, 10, 2, 10, 3, 3, 10, 11, 3, 11, 1 }, smallest.triangles.Take(12));
            int[] reversed = smallest.triangles;
            (reversed[1], reversed[2]) = (reversed[2], reversed[1]);
            Assert.Throws<AssertionException>(() => AssertSphere910Faces(smallest, reversed));
        }

        [Test]
        public void PM10_辺を二面で共有し全頂点が閉じた球面を作る()
        {
            foreach (bool geo in new[] { false, true })
            {
                Mesh mesh = OwnMesh(Sphere10.Build(7, geo));
                Assert.That(mesh.vertices.Distinct().Count(), Is.EqualTo(mesh.vertexCount));
                var edges = new Dictionary<(int, int), int>();
                int[] indices = mesh.triangles;
                for (int i = 0; i < indices.Length; i += 3)
                    for (int side = 0; side < 3; side++)
                    {
                        int a = indices[i + side], b = indices[i + (side + 1) % 3];
                        var edge = (Math.Min(a, b), Math.Max(a, b));
                        edges.TryGetValue(edge, out int count);
                        edges[edge] = count + 1;
                    }
                foreach (int uses in edges.Values) Assert.That(uses, Is.EqualTo(2));
                Assert.That(mesh.vertexCount - edges.Count + indices.Length / 3, Is.EqualTo(2));
            }
        }

        [Test]
        public void PM10_十二頂点二十正三角形と位置だけの単位球を作る()
        {
            foreach (bool geo in new[] { false, true })
            {
                Mesh smallest = OwnMesh(Sphere10.Build(1, geo));
                Vector3[] corners = smallest.vertices;
                foreach (Vector3 corner in corners)
                    Assert.That(corner.magnitude, Is.EqualTo(1f).Within(0.00001f));
                int[] triangles = smallest.triangles;
                float edgeLength = Mathf.Sqrt(2f - 2f / Mathf.Sqrt(5f));
                for (int i = 0; i < triangles.Length; i += 3)
                    for (int side = 0; side < 3; side++)
                        Assert.That(Vector3.Distance(corners[triangles[i + side]], corners[triangles[i + (side + 1) % 3]]),
                            Is.EqualTo(edgeLength).Within(0.00001f));
                Mesh mesh = OwnMesh(Sphere10.Build(8, geo));
                Assert.That(mesh.vertexAttributeCount, Is.EqualTo(1));
                Assert.That(mesh.GetVertexBufferStride(0), Is.EqualTo(12));
                Assert.That(mesh.HasVertexAttribute(VertexAttribute.Normal), Is.False);
                Assert.That(mesh.HasVertexAttribute(VertexAttribute.Tangent), Is.False);
                Assert.That(mesh.HasVertexAttribute(VertexAttribute.TexCoord0), Is.False);
                foreach (Vector3 p in mesh.vertices) Assert.That(p.magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(mesh.bounds.size, Is.EqualTo(Vector3.one * 2));
                AssertContainsVertices(mesh);
            }
        }

        [Test]
        public void PM10_測地線方式は辺を等角度で分け通常方式と分布が異なる()
        {
            const int r = 6;
            Mesh geo = OwnMesh(Sphere10.Build(r, true));
            Mesh regular = OwnMesh(Sphere10.Build(r));
            float edgeAngle = Mathf.Acos(1f / Mathf.Sqrt(5f)) * Mathf.Rad2Deg;
            for (int u = 1; u <= r; u++)
            {
                int index = 2 * r * (u - 1) + 2;
                Assert.That(Vector3.Angle(Vector3.down, geo.vertices[index]),
                    Is.EqualTo(edgeAngle * u / r).Within(0.0001f));
            }
            Assert.That(Vector3.Distance(geo.vertices[2], regular.vertices[2]), Is.GreaterThan(0.01f));
            CollectionAssert.AreEqual(regular.triangles, geo.triangles);
        }

        [UnityTest]
        public IEnumerator PM10_通常更新で方式と解像度を切り替え不正値を断る()
        {
            var component = CreateObject("PM10").AddComponent<Sphere10>();
            yield return null;
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(12));
            Assert.That(component.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(component.Mesh));
            Mesh previous = component.Mesh;
            component.Resolution = 3;
            component.Geodesic = true;
            component.GenerateMesh();
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(92));
            Assert.That(component.Mesh.name, Is.EqualTo("GeoIcosphere"));
            yield return null;
            Assert.That(previous == null, Is.True);
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere10.Build(0));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere10.Build(51, true));
        }
    }
}
