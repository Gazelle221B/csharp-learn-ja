using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using Sphere07 = CSharpLearn.ProceduralMeshes.Lesson07.ProceduralMesh;
using Sphere08 = CSharpLearn.ProceduralMeshes.Lesson08.ProceduralMesh;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        static void AssertSphere78Faces(Vector3[] vertices, int[] triangles)
        {
            for (int i = 0; i < triangles.Length; i += 3)
            {
                Vector3 a = vertices[triangles[i]], b = vertices[triangles[i + 1]], c = vertices[triangles[i + 2]];
                Assert.That(Vector3.Dot(Vector3.Cross(b - a, c - a), a + b + c),
                    Is.GreaterThan(0f), "三角形 " + i / 3 + " は外を向く");
            }
        }

        [Test]
        public void PM07_解像度1と4と50の頂点数と三角形数が正しい()
        {
            foreach (int r in new[] { 1, 4, 50 })
            {
                Mesh mesh = OwnMesh(Sphere07.Build(r));
                Assert.That(mesh.vertexCount, Is.EqualTo(6 * r * r + 2));
                Assert.That(mesh.triangles.Length, Is.EqualTo(36 * r * r));
                Assert.That(mesh.indexFormat, Is.EqualTo(IndexFormat.UInt16));
            }
        }

        [Test]
        public void PM07_最小解像度の索引と全解像度の面が外を向く()
        {
            Mesh cube = OwnMesh(Sphere07.Build(1));
            CollectionAssert.AreEqual(new[] { 2, 0, 6, 2, 6, 7 }, cube.triangles.Take(6));
            foreach (int r in new[] { 1, 2, 8 })
            {
                Mesh mesh = OwnMesh(Sphere07.Build(r));
                AssertSphere78Faces(mesh.vertices, mesh.triangles);
            }
            int[] reversed = (int[])cube.triangles.Clone();
            (reversed[1], reversed[2]) = (reversed[2], reversed[1]);
            Assert.Throws<AssertionException>(() => AssertSphere78Faces(cube.vertices, reversed),
                "向きを壊すと同じ判定が失敗する");
        }

        [Test]
        public void PM07_全ての辺は二面で共有され重複頂点が無い()
        {
            Mesh mesh = OwnMesh(Sphere07.Build(7));
            Assert.That(mesh.vertices.Distinct().Count(), Is.EqualTo(mesh.vertexCount));
            var edgeUses = new Dictionary<(int, int), int>();
            int[] indices = mesh.triangles;
            for (int i = 0; i < indices.Length; i += 3)
                for (int side = 0; side < 3; side++)
                {
                    int a = indices[i + side], b = indices[i + (side + 1) % 3];
                    var edge = (Math.Min(a, b), Math.Max(a, b));
                    edgeUses.TryGetValue(edge, out int count);
                    edgeUses[edge] = count + 1;
                }
            foreach (int uses in edgeUses.Values) Assert.That(uses, Is.EqualTo(2));
            Assert.That(mesh.vertexCount - edgeUses.Count + indices.Length / 3, Is.EqualTo(2));
        }

        [Test]
        public void PM07_位置だけの12バイトで単位球と境界を表す()
        {
            Mesh mesh = OwnMesh(Sphere07.Build(6));
            Assert.That(mesh.vertexAttributeCount, Is.EqualTo(1));
            Assert.That(mesh.GetVertexBufferStride(0), Is.EqualTo(12));
            Assert.That(mesh.HasVertexAttribute(VertexAttribute.Normal), Is.False);
            Assert.That(mesh.HasVertexAttribute(VertexAttribute.Tangent), Is.False);
            Assert.That(mesh.HasVertexAttribute(VertexAttribute.TexCoord0), Is.False);
            foreach (Vector3 vertex in mesh.vertices) Assert.That(vertex.magnitude, Is.EqualTo(1f).Within(0.00001f));
            Assert.That(mesh.vertices[0].x, Is.EqualTo(-Mathf.Sqrt(1f / 3f)).Within(0.00001f));
            Assert.That(mesh.bounds.size, Is.EqualTo(Vector3.one * 2));
            AssertContainsVertices(mesh);
        }

        static string[] Sphere78Triangles(Mesh mesh)
        {
            Vector3[] vertices = mesh.vertices;
            int[] triangles = mesh.triangles;
            var faces = new string[triangles.Length / 3];
            for (int i = 0; i < faces.Length; i++)
            {
                var corners = new string[3];
                for (int c = 0; c < 3; c++) corners[c] = vertices[triangles[3 * i + c]].ToString("F6");
                Array.Sort(corners, StringComparer.Ordinal);
                faces[i] = string.Join("|", corners);
            }
            Array.Sort(faces, StringComparer.Ordinal);
            return faces;
        }

        [Test]
        public void PM07_最適化の三方式が形と外向きの面を保つ()
        {
            Mesh original = OwnMesh(Sphere07.Build(8));
            foreach (var mode in new[] { Sphere07.MeshOptimizationMode.ReorderIndices,
                Sphere07.MeshOptimizationMode.ReorderVertices,
                Sphere07.MeshOptimizationMode.ReorderIndices | Sphere07.MeshOptimizationMode.ReorderVertices })
            {
                Mesh optimized = OwnMesh(Sphere07.Build(8, mode));
                CollectionAssert.AreEqual(Sphere78Triangles(original), Sphere78Triangles(optimized));
                AssertSphere78Faces(optimized.vertices, optimized.triangles);
                Assert.That(optimized.bounds, Is.EqualTo(original.bounds));
            }
        }

        [UnityTest]
        public IEnumerator PM07_通常更新で生成して解像度変更と不正値を扱う()
        {
            var component = CreateObject("PM07").AddComponent<Sphere07>();
            component.Resolution = 2;
            yield return null;
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(26));
            Assert.That(component.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(component.Mesh));
            Mesh previous = component.Mesh;
            component.Resolution = 3;
            component.GenerateMesh();
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(56));
            yield return null;
            Assert.That(previous == null, Is.True);
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere07.Build(0));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere07.Build(51));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere07.Build(1, (Sphere07.MeshOptimizationMode)4));
        }

        [Test]
        public void PM08_解像度1と4と50の頂点数と三角形数が正しい()
        {
            foreach (int r in new[] { 1, 4, 50 })
            {
                Mesh mesh = OwnMesh(Sphere08.Build(r));
                Assert.That(mesh.vertexCount, Is.EqualTo(4 * r * r + 2 * r + 7));
                Assert.That(mesh.triangles.Length, Is.EqualTo(24 * r * r));
            }
        }

        [Test]
        public void PM08_ひし形の索引は極と継ぎ目へつながり面が外を向く()
        {
            Mesh octahedron = OwnMesh(Sphere08.Build(1));
            CollectionAssert.AreEqual(new[] { 9, 0, 8, 9, 8, 4 }, octahedron.triangles.Take(6));
            foreach (int r in new[] { 1, 2, 7 })
            {
                Mesh mesh = OwnMesh(Sphere08.Build(r));
                AssertSphere78Faces(mesh.vertices, mesh.triangles);
            }
            int[] reversed = (int[])octahedron.triangles.Clone();
            (reversed[1], reversed[2]) = (reversed[2], reversed[1]);
            Assert.Throws<AssertionException>(() => AssertSphere78Faces(octahedron.vertices, reversed));
        }

        [Test]
        public void PM08_極の八頂点はひし形ごとにUVと接線を持つ()
        {
            Mesh mesh = OwnMesh(Sphere08.Build(4));
            for (int i = 0; i < 4; i++)
            {
                Assert.That(mesh.vertices[i], Is.EqualTo(Vector3.down));
                Assert.That(mesh.vertices[i + 4], Is.EqualTo(Vector3.up));
                Assert.That(mesh.uv[i].x, Is.EqualTo(0.125f + i * 0.25f));
                Assert.That(mesh.uv[i].y, Is.Zero);
                Assert.That(mesh.uv[i + 4].y, Is.EqualTo(1f));
                float angle = Mathf.PI * (0.25f + i * 0.5f);
                Assert.That(mesh.tangents[i].x, Is.EqualTo(Mathf.Cos(angle)).Within(0.00001f));
                Assert.That(mesh.tangents[i].z, Is.EqualTo(Mathf.Sin(angle)).Within(0.00001f));
                Assert.That(mesh.tangents[i + 4], Is.EqualTo(mesh.tangents[i]));
            }
        }

        [Test]
        public void PM08_継ぎ目の同じ位置にUが0と1の二頂点を置く()
        {
            const int resolution = 5;
            Mesh mesh = OwnMesh(Sphere08.Build(resolution));
            Vector3[] positions = mesh.vertices;
            Vector2[] uv = mesh.uv;
            for (int seam = 8; seam < 2 * resolution + 7; seam++)
            {
                Assert.That(uv[seam].x, Is.Zero);
                int other = Array.FindIndex(positions, 2 * resolution + 7,
                    point => (point - positions[seam]).sqrMagnitude < 1e-10f);
                Assert.That(other, Is.GreaterThanOrEqualTo(0));
                Assert.That(uv[other].x, Is.EqualTo(1f));
                Assert.That(uv[other].y, Is.EqualTo(uv[seam].y).Within(0.00001f));
            }
        }

        [Test]
        public void PM08_位置から法線接線と緯度経度UVを求め境界内に収まる()
        {
            Mesh mesh = OwnMesh(Sphere08.Build(8));
            for (int i = 0; i < mesh.vertexCount; i++)
            {
                Vector3 p = mesh.vertices[i], n = mesh.normals[i];
                Vector4 t = mesh.tangents[i];
                Vector2 uv = mesh.uv[i];
                Assert.That(p.magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That((n - p).magnitude, Is.LessThan(0.00001f));
                Assert.That(new Vector3(t.x, t.y, t.z).magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(Vector3.Dot(n, t), Is.EqualTo(0f).Within(0.00001f));
                Assert.That(t.w, Is.EqualTo(-1f));
                Assert.That(uv.x, Is.InRange(0f, 1f));
                Assert.That(uv.y, Is.EqualTo(Mathf.Asin(p.y) / Mathf.PI + 0.5f).Within(0.00001f));
            }
            Assert.That(mesh.bounds.size, Is.EqualTo(Vector3.one * 2));
            AssertContainsVertices(mesh);
        }

        [UnityTest]
        public IEnumerator PM08_通常更新と再生成が動き不正な解像度を断る()
        {
            var component = CreateObject("PM08").AddComponent<Sphere08>();
            component.Resolution = 1;
            yield return null;
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(13));
            Assert.That(component.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(component.Mesh));
            Mesh previous = component.Mesh;
            component.Resolution = 2;
            component.GenerateMesh();
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(27));
            yield return null;
            Assert.That(previous == null, Is.True);
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere08.Build(0));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere08.Build(51));
        }
    }
}
