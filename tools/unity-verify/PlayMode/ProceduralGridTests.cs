using System;
using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using Grid02 = CSharpLearn.ProceduralMeshes.Lesson02.ProceduralMesh;
using Grid03 = CSharpLearn.ProceduralMeshes.Lesson03.ProceduralMesh;
using Grid04 = CSharpLearn.ProceduralMeshes.Lesson04.ProceduralMesh;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        Mesh OwnMesh(Mesh mesh)
        {
            resources.Add(mesh);
            return mesh;
        }

        static void AssertUpwardTriangles(Mesh mesh)
        {
            Vector3[] vertices = mesh.vertices;
            int[] triangles = mesh.triangles;
            for (int i = 0; i < triangles.Length; i += 3)
            {
                Vector3 a = vertices[triangles[i]], b = vertices[triangles[i + 1]], c = vertices[triangles[i + 2]];
                Assert.That(Vector3.Cross(b - a, c - a).y, Is.GreaterThan(0f), "表側は +Y へ向く " + i / 3);
            }
        }

        static void AssertMeshAttributes(Mesh mesh)
        {
            foreach (Vector3 normal in mesh.normals) Assert.That(normal, Is.EqualTo(Vector3.up));
            foreach (Vector4 tangent in mesh.tangents) Assert.That(tangent, Is.EqualTo(new Vector4(1, 0, 0, -1)));
            foreach (Vector2 uv in mesh.uv)
            {
                Assert.That(uv.x, Is.InRange(0f, 1f));
                Assert.That(uv.y, Is.InRange(0f, 1f));
            }
        }

        static void AssertContainsVertices(Mesh mesh)
        {
            Bounds bounds = mesh.bounds;
            bounds.Expand(0.0001f);
            foreach (Vector3 vertex in mesh.vertices) Assert.That(bounds.Contains(vertex), Is.True);
            Assert.That(mesh.GetSubMesh(0).bounds, Is.EqualTo(mesh.bounds));
        }

        [Test]
        public void PM02_解像度1と3で頂点数と索引数が変わる()
        {
            Mesh one = OwnMesh(Grid02.Build(1));
            Mesh three = OwnMesh(Grid02.Build(3));
            Assert.That(one.vertexCount, Is.EqualTo(4));
            Assert.That(one.triangles.Length, Is.EqualTo(6));
            Assert.That(three.vertexCount, Is.EqualTo(36));
            Assert.That(three.triangles.Length, Is.EqualTo(54));
            Assert.That(three.indexFormat, Is.EqualTo(IndexFormat.UInt16));
        }

        [Test]
        public void PM02_各四角形は時計回りの独立した頂点を使う()
        {
            Mesh mesh = OwnMesh(Grid02.Build(2));
            CollectionAssert.AreEqual(new[] { 0, 2, 1, 1, 2, 3, 4, 6, 5, 5, 6, 7 }, mesh.triangles.Take(12));
            AssertUpwardTriangles(mesh);
            Assert.That(mesh.vertices[1], Is.EqualTo(mesh.vertices[4]));
        }

        [Test]
        public void PM02_各四角形のUV法線接線と境界が正しい()
        {
            Mesh mesh = OwnMesh(Grid02.Build(3));
            AssertMeshAttributes(mesh);
            CollectionAssert.AreEqual(new[] { Vector2.zero, Vector2.right, Vector2.up, Vector2.one }, mesh.uv.Take(4));
            Assert.That(mesh.bounds.size, Is.EqualTo(new Vector3(1, 0, 1)));
            Assert.That(mesh.vertices[0], Is.EqualTo(new Vector3(-0.5f, 0, -0.5f)));
            AssertContainsVertices(mesh);
        }

        [Test]
        public void PM02_一列と四列の書き込み内容が一致する()
        {
            Mesh single = OwnMesh(Grid02.Build(7));
            Mesh multi = OwnMesh(Grid02.Build(7, multiStream: true));
            Assert.That(single.vertexBufferCount, Is.EqualTo(1));
            Assert.That(multi.vertexBufferCount, Is.EqualTo(4));
            CollectionAssert.AreEqual(single.vertices, multi.vertices);
            CollectionAssert.AreEqual(single.normals, multi.normals);
            CollectionAssert.AreEqual(single.tangents, multi.tangents);
            CollectionAssert.AreEqual(single.uv, multi.uv);
            CollectionAssert.AreEqual(single.triangles, multi.triangles);
        }

        [UnityTest]
        public IEnumerator PM02_コンポーネントの通常更新と再生成でメッシュが入れ替わる()
        {
            GameObject target = CreateObject("PM02 mesh");
            Grid02 component = target.AddComponent<Grid02>();
            component.Resolution = 2;
            yield return null;
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(16));
            Assert.That(target.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(component.Mesh));
            Assert.That(component.enabled, Is.False);
            Mesh previous = component.Mesh;
            component.Resolution = 3;
            component.GenerateMesh();
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(36));
            Assert.That(component.Mesh, Is.Not.SameAs(previous));
            yield return null;
            Assert.That(previous == null, Is.True, "置き換えたメッシュを解放する");
        }

        [Test]
        public void PM02_対応範囲外の解像度を確保前に断る()
        {
            Assert.Throws<ArgumentOutOfRangeException>(() => Grid02.Build(0));
            Assert.Throws<ArgumentOutOfRangeException>(() => Grid02.Build(11));
        }

        [Test]
        public void PM03_頂点を共有すると解像度4で64個から25個へ減る()
        {
            Mesh independent = OwnMesh(Grid03.Build(4));
            Mesh shared = OwnMesh(Grid03.Build(4, Grid03.MeshType.SharedSquareGrid));
            Assert.That(independent.vertexCount, Is.EqualTo(64));
            Assert.That(shared.vertexCount, Is.EqualTo(25));
            Assert.That(shared.triangles.Length, Is.EqualTo(96));
        }

        [Test]
        public void PM03_共有格子の索引が隣の四角形と頂点を共有する()
        {
            Mesh mesh = OwnMesh(Grid03.Build(2, Grid03.MeshType.SharedSquareGrid));
            CollectionAssert.AreEqual(new[] { 0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5 }, mesh.triangles.Take(12));
            AssertUpwardTriangles(mesh);
        }

        [Test]
        public void PM03_UVが全面で連続し法線接線が上と右を向く()
        {
            Mesh mesh = OwnMesh(Grid03.Build(2, Grid03.MeshType.SharedSquareGrid));
            AssertMeshAttributes(mesh);
            Assert.That(mesh.uv[0], Is.EqualTo(Vector2.zero));
            Assert.That(mesh.uv[4], Is.EqualTo(new Vector2(0.5f, 0.5f)));
            Assert.That(mesh.uv[8], Is.EqualTo(Vector2.one));
            Assert.That(mesh.bounds.size.y, Is.EqualTo(1f), "GPU の振幅最大0.5に備える");
            AssertContainsVertices(mesh);
        }

        [Test]
        public void PM03_最大解像度も共有格子の二種類のストリームが一致する()
        {
            Mesh single = OwnMesh(Grid03.Build(50, Grid03.MeshType.SharedSquareGrid));
            Mesh multi = OwnMesh(Grid03.Build(50, Grid03.MeshType.SharedSquareGrid, true));
            Assert.That(single.vertexCount, Is.EqualTo(2601));
            Assert.That(single.triangles.Length, Is.EqualTo(15000));
            CollectionAssert.AreEqual(single.vertices, multi.vertices);
            CollectionAssert.AreEqual(single.uv, multi.uv);
            CollectionAssert.AreEqual(single.triangles, multi.triangles);
        }

        [UnityTest]
        public IEnumerator PM03_URPの波を有効にすると実際の描画が変わる()
        {
            Mesh mesh = OwnMesh(Grid03.Build(40, Grid03.MeshType.SharedSquareGrid));
            GameObject target = CreateObject("PM03 ripple");
            target.AddComponent<MeshFilter>().sharedMesh = mesh;
            Material material = CreateMaterial("ProceduralMeshes/ModifiedGrid/Ripple URP");
            target.AddComponent<MeshRenderer>().sharedMaterial = material;
            material.SetFloat("_RippleTime", 0.3f);
            material.SetFloat("_RippleAmplitude", 0.18f);
            Camera camera = CreateCamera(new Vector3(0.8f, 0.7f, -1.2f), Vector3.zero, 0.6f);
            CreateLight(new Vector3(40, -30, 0));
            material.DisableKeyword("_RIPPLE");
            yield return WaitForRendering();
            Color32[] flat = Capture(camera);
            AssertRendered(flat);
            material.EnableKeyword("_RIPPLE");
            yield return WaitForRendering();
            Color32[] rippled = Capture(camera);
            AssertRendered(rippled);
            int changed = 0;
            for (int i = 0; i < flat.Length; i++)
                if (Mathf.Abs(flat[i].r - rippled[i].r) + Mathf.Abs(flat[i].g - rippled[i].g) +
                    Mathf.Abs(flat[i].b - rippled[i].b) > 24) changed++;
            Assert.That(changed, Is.GreaterThan(1000), "頂点位置と照明の変化が画像へ現れる");
            foreach (Vector3 vertex in mesh.vertices) Assert.That(vertex.y, Is.Zero, "GPUの変位でCPU配列は変わらない");
        }

        [Test]
        public void PM03_解像度と生成器の不正値を断る()
        {
            Assert.Throws<ArgumentOutOfRangeException>(() => Grid03.Build(51));
            Assert.Throws<ArgumentOutOfRangeException>(() => Grid03.Build(2, (Grid03.MeshType)99));
        }

        [Test]
        public void PM04_正三角形格子は同じ長さの辺で上を向く()
        {
            Mesh mesh = OwnMesh(Grid04.Build(4, Grid04.MeshType.SharedTriangleGrid));
            Assert.That(mesh.vertexCount, Is.EqualTo(25));
            Assert.That(mesh.triangles.Length, Is.EqualTo(96));
            AssertUpwardTriangles(mesh);
            Vector3[] vertices = mesh.vertices;
            int[] triangles = mesh.triangles;
            for (int i = 0; i < triangles.Length; i += 3)
                for (int side = 0; side < 3; side++)
                    Assert.That(Vector3.Distance(vertices[triangles[i + side]], vertices[triangles[i + (side + 1) % 3]]),
                        Is.EqualTo(0.25f).Within(0.00001f));
        }

        [Test]
        public void PM04_行の偶奇で対角線を切り替える()
        {
            Mesh mesh = OwnMesh(Grid04.Build(2, Grid04.MeshType.SharedTriangleGrid));
            CollectionAssert.AreEqual(new[] { 0, 3, 1, 1, 3, 4 }, mesh.triangles.Take(6));
            CollectionAssert.AreEqual(new[] { 3, 6, 7, 3, 7, 4 }, mesh.triangles.Skip(12).Take(6));
            Assert.That(mesh.vertices[3].x - mesh.vertices[0].x, Is.EqualTo(0.25f).Within(0.00001f));
            Assert.That(mesh.uv[3].x, Is.EqualTo(0.2f).Within(0.00001f));
            AssertMeshAttributes(mesh);
            AssertContainsVertices(mesh);
        }

        [Test]
        public void PM04_尖った六角形は中心と外周の7頂点と6三角形でできる()
        {
            Mesh mesh = OwnMesh(Grid04.Build(1, Grid04.MeshType.PointyHexagonGrid));
            Assert.That(mesh.vertexCount, Is.EqualTo(7));
            CollectionAssert.AreEqual(new[] { 0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 1 }, mesh.triangles);
            Assert.That(mesh.vertices[1], Is.EqualTo(new Vector3(0, 0, -0.5f)));
            Assert.That(mesh.vertices[4], Is.EqualTo(new Vector3(0, 0, 0.5f)));
            Assert.That(mesh.uv[0], Is.EqualTo(new Vector2(0.5f, 0.5f)));
            Assert.That(mesh.uv[1], Is.EqualTo(new Vector2(0.5f, 0f)));
            AssertUpwardTriangles(mesh);
            AssertContainsVertices(mesh);
        }

        [Test]
        public void PM04_平らな六角形は軸を入れ替えても表向きを保つ()
        {
            Mesh mesh = OwnMesh(Grid04.Build(1, Grid04.MeshType.FlatHexagonGrid));
            Assert.That(mesh.vertices[1], Is.EqualTo(new Vector3(-0.5f, 0, 0)));
            Assert.That(mesh.vertices[4], Is.EqualTo(new Vector3(0.5f, 0, 0)));
            Assert.That(mesh.vertices[2].z, Is.GreaterThan(0f));
            Assert.That(mesh.uv[1], Is.EqualTo(new Vector2(0f, 0.5f)));
            AssertUpwardTriangles(mesh);
            AssertMeshAttributes(mesh);
            AssertContainsVertices(mesh);
        }

        [Test]
        public void PM04_六角格子の個数と境界は解像度と向きに合う()
        {
            foreach (Grid04.MeshType type in new[] { Grid04.MeshType.PointyHexagonGrid, Grid04.MeshType.FlatHexagonGrid })
            {
                Mesh mesh = OwnMesh(Grid04.Build(3, type));
                Assert.That(mesh.vertexCount, Is.EqualTo(63));
                Assert.That(mesh.triangles.Length, Is.EqualTo(162));
                float wide = 7f * Mathf.Sqrt(3f) / 12f;
                Assert.That(mesh.bounds.size.x, Is.EqualTo(type == Grid04.MeshType.PointyHexagonGrid ? wide : 5f / 6f).Within(0.00001f));
                Assert.That(mesh.bounds.size.z, Is.EqualTo(type == Grid04.MeshType.PointyHexagonGrid ? 5f / 6f : wide).Within(0.00001f));
                AssertUpwardTriangles(mesh);
                AssertContainsVertices(mesh);
            }
        }

        [Test]
        public void PM04_すべての生成器で一列と四列が一致し最大解像度が収まる()
        {
            foreach (Grid04.MeshType type in Enum.GetValues(typeof(Grid04.MeshType)))
            {
                Mesh single = OwnMesh(Grid04.Build(50, type));
                Mesh multi = OwnMesh(Grid04.Build(50, type, true));
                Assert.That(single.vertexCount, Is.LessThan(65536));
                CollectionAssert.AreEqual(single.vertices, multi.vertices);
                CollectionAssert.AreEqual(single.triangles, multi.triangles);
                CollectionAssert.AreEqual(single.uv, multi.uv);
                AssertUpwardTriangles(single);
                AssertContainsVertices(single);
            }
        }
    }
}
