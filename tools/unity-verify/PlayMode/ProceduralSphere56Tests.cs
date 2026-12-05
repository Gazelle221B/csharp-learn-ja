using System;
using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using Sphere05 = CSharpLearn.ProceduralMeshes.Lesson05.ProceduralMesh;
using Sphere06 = CSharpLearn.ProceduralMeshes.Lesson06.ProceduralMesh;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        static void AssertSphereWinding(Mesh mesh)
        {
            Vector3[] vertices = mesh.vertices;
            int[] indices = mesh.triangles;
            for (int i = 0; i < indices.Length; i += 3)
            {
                Vector3 a = vertices[indices[i]], b = vertices[indices[i + 1]], c = vertices[indices[i + 2]];
                Assert.That(Vector3.Dot(Vector3.Cross(b - a, c - a), a + b + c),
                    Is.GreaterThan(0.00000001f), "三角形の表が外を向く " + i / 3);
            }
        }

        static void AssertSphereBounds(Mesh mesh)
        {
            Assert.That(mesh.bounds.center, Is.EqualTo(Vector3.zero));
            Assert.That(mesh.bounds.size, Is.EqualTo(Vector3.one * 2f));
            Assert.That(mesh.GetSubMesh(0).bounds, Is.EqualTo(mesh.bounds));
            Bounds bounds = mesh.bounds;
            bounds.Expand(0.00001f);
            foreach (Vector3 position in mesh.vertices)
                Assert.That(bounds.Contains(position), Is.True);
        }

        [Test]
        public void PM05_解像度1と3で極の空三角形と継ぎ目の極を省く()
        {
            Mesh one = OwnMesh(Sphere05.Build(1));
            Mesh three = OwnMesh(Sphere05.Build(3));
            Assert.That(one.vertexCount, Is.EqualTo(13));
            Assert.That(one.triangles.Length, Is.EqualTo(24));
            Assert.That(three.vertexCount, Is.EqualTo(89));
            Assert.That(three.triangles.Length, Is.EqualTo(360));
            Assert.That(one.vertices.Count(p => p == Vector3.down), Is.EqualTo(4));
            Assert.That(one.vertices.Count(p => p == Vector3.up), Is.EqualTo(4));
        }

        [Test]
        public void PM05_最初の三角形の索引と全三角形の表向きが正しい()
        {
            Mesh mesh = OwnMesh(Sphere05.Build(1));
            CollectionAssert.AreEqual(new[] { 1, 0, 2, 0, 3, 2 }, mesh.triangles.Take(6));
            AssertSphereWinding(mesh);
            AssertSphereWinding(OwnMesh(Sphere05.Build(7)));
            // 検査自体も確かめる。表裏を反転した一枚を見逃さない。
            int[] indices = mesh.triangles;
            (indices[0], indices[1]) = (indices[1], indices[0]);
            mesh.triangles = indices;
            Assert.Throws<AssertionException>(() => AssertSphereWinding(mesh));
        }

        [Test]
        public void PM05_単位球の法線と極の半歩ずらしたUV接線が正しい()
        {
            Mesh mesh = OwnMesh(Sphere05.Build(1));
            Vector3[] positions = mesh.vertices;
            Vector3[] normals = mesh.normals;
            Vector4[] tangents = mesh.tangents;
            for (int i = 0; i < positions.Length; i++)
            {
                Assert.That(positions[i].magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(Vector3.Distance(positions[i], normals[i]), Is.LessThan(0.00001f));
                Assert.That(Vector3.Dot(normals[i], (Vector3)tangents[i]), Is.EqualTo(0f).Within(0.00001f));
                Assert.That(((Vector3)tangents[i]).magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(tangents[i].w, Is.EqualTo(-1f));
            }
            Assert.That(mesh.uv[1], Is.EqualTo(new Vector2(0.125f, 0f)));
            Assert.That(mesh.uv[3], Is.EqualTo(new Vector2(0.125f, 1f)));
            Assert.That(tangents[1].x, Is.EqualTo(Mathf.Sqrt(0.5f)).Within(0.00001f));
            Assert.That(tangents[1].z, Is.EqualTo(Mathf.Sqrt(0.5f)).Within(0.00001f));
            AssertSphereBounds(mesh);
        }

        [Test]
        public void PM05_継ぎ目の位置は重なりUVの左右端を別々に持つ()
        {
            Mesh mesh = OwnMesh(Sphere05.Build(3));
            for (int v = 1; v < 6; v++)
            {
                int seam = v - 1, last = 7 * 12 - 2 + v;
                Assert.That(Vector3.Distance(mesh.vertices[seam], mesh.vertices[last]), Is.LessThan(0.00001f));
                Assert.That(mesh.uv[seam].x, Is.EqualTo(0f));
                Assert.That(mesh.uv[last].x, Is.EqualTo(1f));
                Assert.That(mesh.uv[seam].y, Is.EqualTo(mesh.uv[last].y));
            }
        }

        [Test]
        public void PM05_最大解像度の二種類のストリームが一致し不正値を断る()
        {
            Mesh single = OwnMesh(Sphere05.Build(50));
            Mesh multi = OwnMesh(Sphere05.Build(50, multiStream: true));
            Assert.That(single.vertexCount, Is.EqualTo(20299));
            CollectionAssert.AreEqual(single.vertices, multi.vertices);
            CollectionAssert.AreEqual(single.normals, multi.normals);
            CollectionAssert.AreEqual(single.tangents, multi.tangents);
            CollectionAssert.AreEqual(single.uv, multi.uv);
            CollectionAssert.AreEqual(single.triangles, multi.triangles);
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere05.Build(0));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere05.Build(51));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere05.Build(1, (Sphere05.MeshType)99));
        }

        [UnityTest]
        public IEnumerator PM05_通常更新で球を生成し再生成で古いメッシュを解放する()
        {
            GameObject target = CreateObject("PM05 sphere");
            Sphere05 component = target.AddComponent<Sphere05>();
            component.Resolution = 1;
            yield return null;
            Mesh previous = component.Mesh;
            Assert.That(previous.vertexCount, Is.EqualTo(13));
            Assert.That(target.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(previous));
            component.Resolution = 3;
            component.GenerateMesh();
            Assert.That(component.Mesh.vertexCount, Is.EqualTo(89));
            yield return null;
            Assert.That(previous == null, Is.True);
            Assert.That(component.enabled, Is.False);
        }

        [Test]
        public void PM06_六面の独立した四角形は解像度に応じて増える()
        {
            Mesh one = OwnMesh(Sphere06.Build(1));
            Mesh four = OwnMesh(Sphere06.Build(4));
            Assert.That(one.vertexCount, Is.EqualTo(24));
            Assert.That(one.triangles.Length, Is.EqualTo(36));
            Assert.That(four.vertexCount, Is.EqualTo(384));
            Assert.That(four.triangles.Length, Is.EqualTo(576));
            Assert.That(Vector3.Distance(one.vertices[0], Vector3.one * -Mathf.Sqrt(1f / 3f)), Is.LessThan(0.00001f));
        }

        [Test]
        public void PM06_全六面の三角形が外を向き四頂点の索引を繰り返す()
        {
            foreach (Sphere06.MeshType type in Enum.GetValues(typeof(Sphere06.MeshType)))
            {
                Mesh mesh = OwnMesh(Sphere06.Build(3, type));
                CollectionAssert.AreEqual(new[] { 0, 2, 1, 1, 2, 3, 4, 6, 5, 5, 6, 7 }, mesh.triangles.Take(12));
                AssertSphereWinding(mesh);
            }
        }

        [Test]
        public void PM06_四角形ごとのUV接線と辺から求める法線が直交する()
        {
            Mesh mesh = OwnMesh(Sphere06.Build(3));
            Vector3[] positions = mesh.vertices, normals = mesh.normals;
            Vector4[] tangents = mesh.tangents;
            Vector2[] uvs = mesh.uv;
            Vector2[] expectedUV = { Vector2.zero, Vector2.right, Vector2.up, Vector2.one };
            for (int i = 0; i < positions.Length; i++)
            {
                Assert.That(positions[i].magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(normals[i].magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(Vector3.Dot(normals[i], (Vector3)tangents[i]), Is.EqualTo(0f).Within(0.00001f));
                Assert.That(tangents[i].w, Is.EqualTo(-1f));
                Assert.That(uvs[i], Is.EqualTo(expectedUV[i % 4]));
                Assert.That(Vector3.Dot(normals[i], positions[i]), Is.GreaterThan(0.8f));
            }
            Vector3 expectedTangent = (positions[1] - positions[0]).normalized;
            Vector3 expectedNormal = Vector3.Cross(positions[2] - positions[0], expectedTangent).normalized;
            Assert.That(Vector3.Distance(expectedTangent, (Vector3)tangents[0]), Is.LessThan(0.00001f));
            Assert.That(Vector3.Distance(expectedNormal, normals[0]), Is.LessThan(0.00001f));
            // 値を取り違えると同じ UV 検査が確実に落ちる。
            uvs[0] = Vector2.one;
            Assert.Throws<AssertionException>(() => Assert.That(uvs[0], Is.EqualTo(expectedUV[0])));
        }

        [Test]
        public void PM06_正規化と均等化は同じ点を異なる単位球の位置へ移す()
        {
            Mesh equalized = OwnMesh(Sphere06.Build(4));
            Mesh normalized = OwnMesh(Sphere06.Build(4, Sphere06.MeshType.NormalizedCubeSphere));
            Mesh cube = OwnMesh(Sphere06.Build(4, Sphere06.MeshType.Cube));
            // 最初の面の次の列は x=-0.5,y=-1,z=-1 から始まる。
            int index = 16;
            Vector3 p = new Vector3(-0.5f, -1f, -1f);
            Assert.That(cube.vertices[index], Is.EqualTo(p));
            Assert.That(Vector3.Distance(normalized.vertices[index], p.normalized), Is.LessThan(0.00001f));
            Vector3 expected = new Vector3(-0.5f * Mathf.Sqrt(1f / 3f), -Mathf.Sqrt(11f / 24f), -Mathf.Sqrt(11f / 24f));
            Assert.That(Vector3.Distance(equalized.vertices[index], expected), Is.LessThan(0.00001f));
            Assert.That(Vector3.Distance(equalized.vertices[index], normalized.vertices[index]), Is.GreaterThan(0.04f));
            AssertSphereBounds(equalized);
            AssertSphereBounds(cube);
        }

        [Test]
        public void PM06_最大解像度の二種類のストリームが一致し不正値を断る()
        {
            Mesh single = OwnMesh(Sphere06.Build(50));
            Mesh multi = OwnMesh(Sphere06.Build(50, multiStream: true));
            Assert.That(single.vertexCount, Is.EqualTo(60000));
            Assert.That(single.triangles.Length, Is.EqualTo(90000));
            CollectionAssert.AreEqual(single.vertices, multi.vertices);
            CollectionAssert.AreEqual(single.normals, multi.normals);
            CollectionAssert.AreEqual(single.tangents, multi.tangents);
            CollectionAssert.AreEqual(single.uv, multi.uv);
            CollectionAssert.AreEqual(single.triangles, multi.triangles);
            AssertSphereBounds(single);
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere06.Build(0));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere06.Build(51));
            Assert.Throws<ArgumentOutOfRangeException>(() => Sphere06.Build(1, (Sphere06.MeshType)99));
        }

        [UnityTest]
        public IEnumerator PM06_通常更新と再生成で球と立方体を切り替える()
        {
            GameObject target = CreateObject("PM06 sphere");
            Sphere06 component = target.AddComponent<Sphere06>();
            component.Resolution = 1;
            yield return null;
            Mesh previous = component.Mesh;
            Assert.That(previous.vertexCount, Is.EqualTo(24));
            Assert.That(previous.vertices[0].magnitude, Is.EqualTo(1f).Within(0.00001f));
            component.Type = Sphere06.MeshType.Cube;
            component.GenerateMesh();
            Assert.That(target.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(component.Mesh));
            Assert.That(component.Mesh.vertices[0], Is.EqualTo(-Vector3.one));
            yield return null;
            Assert.That(previous == null, Is.True);
        }
    }
}
