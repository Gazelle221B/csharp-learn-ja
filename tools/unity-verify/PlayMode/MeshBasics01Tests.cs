using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using G = CSharpLearn.MeshBasics.ProceduralGrid;

namespace UnityVerify
{
    public sealed class MeshBasics01Tests
    {
        GameObject owner;
        [TearDown] public void TearDown() { if (owner != null) Object.DestroyImmediate(owner); }

        G.ProceduralGrid Grid(int x = 10, int y = 5)
        {
            owner = new GameObject("Mesh Basics 01 test");
            var grid = owner.AddComponent<G.ProceduralGrid>();
            grid.xSize = x; grid.ySize = y; grid.Generate();
            return grid;
        }

        [Test] public void MB01_頂点六十六と索引三百を行順に作る()
        {
            Mesh mesh = Grid().Mesh;
            Assert.That(mesh.vertexCount, Is.EqualTo(66));
            Assert.That(mesh.triangles.Length, Is.EqualTo(300));
            Assert.That(mesh.vertices[12], Is.EqualTo(new Vector3(1f, 1f, 0f)));
            CollectionAssert.AreEqual(new[] { 0, 11, 1, 1, 11, 12 }, mesh.triangles.Take(6));
        }

        [Test] public void MB01_時計回りの全三角形は負Zで回転後は正Yへ向く()
        {
            var grid = Grid(4, 3);
            Mesh mesh = grid.Mesh;
            Vector3[] vertices = mesh.vertices;
            int[] triangles = mesh.triangles;
            grid.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            for (int i = 0; i < triangles.Length; i += 3)
            {
                Vector3 cross = Vector3.Cross(vertices[triangles[i + 1]] - vertices[triangles[i]], vertices[triangles[i + 2]] - vertices[triangles[i]]);
                Assert.That(cross.z, Is.LessThan(0f));
                Assert.That(grid.transform.TransformDirection(cross).y, Is.GreaterThan(0f));
                Assert.That(Vector3.Dot(cross, Vector3.forward), Is.LessThan(0f), "+Z 側は裏面");
            }
        }

        [Test] public void MB01_UV端点と法線と接線の符号が一致する()
        {
            Mesh mesh = Grid(4, 3).Mesh;
            Assert.That(mesh.uv[0], Is.EqualTo(Vector2.zero));
            Assert.That(mesh.uv[19], Is.EqualTo(Vector2.one));
            Assert.That(mesh.uv[6], Is.EqualTo(new Vector2(0.25f, 1f / 3f)));
            foreach (Vector2 uv in mesh.uv) { Assert.That(uv.x, Is.InRange(0f, 1f)); Assert.That(uv.y, Is.InRange(0f, 1f)); }
            foreach (Vector3 normal in mesh.normals) Assert.That(normal, Is.EqualTo(Vector3.back));
            foreach (Vector4 tangent in mesh.tangents) Assert.That(tangent, Is.EqualTo(new Vector4(1f, 0f, 0f, -1f)));
            Assert.That(Vector3.Cross(mesh.normals[0], Vector3.right) * mesh.tangents[0].w, Is.EqualTo(Vector3.up));
        }

        [Test] public void MB01_一列と縦長と横長でも添字が範囲内で隙間なく覆う()
        {
            var grid = Grid();
            foreach (Vector2Int size in new[] { new Vector2Int(1, 1), new Vector2Int(2, 7), new Vector2Int(9, 2) })
            {
                grid.xSize = size.x; grid.ySize = size.y; grid.Generate();
                Assert.That(grid.Mesh.vertexCount, Is.EqualTo((size.x + 1) * (size.y + 1)));
                Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(size.x * size.y * 6));
                Assert.That(grid.Mesh.triangles.Max(), Is.EqualTo(grid.Mesh.vertexCount - 1));
                Assert.That(grid.Mesh.bounds.size, Is.EqualTo(new Vector3(size.x, size.y, 0f)));
            }
        }

        [Test] public void MB01_生成画像と通常起動は法線マップを接続する()
        {
            var scene = G.ProceduralGridScene.Create(4, 3); owner = scene.gameObject;
            Assert.That(scene.Grid.Mesh.vertexCount, Is.EqualTo(20));
            Assert.That(scene.GridMaterial.shader.name, Is.EqualTo("Universal Render Pipeline/Lit"));
            Assert.That(scene.GridMaterial.IsKeywordEnabled("_NORMALMAP"), Is.True);
            var normal = (Texture2D)scene.GridMaterial.GetTexture("_BumpMap");
            Assert.That(normal.isDataSRGB, Is.False);
            Assert.That(normal.GetPixel(0, 8).a, Is.Not.EqualTo(normal.GetPixel(16, 8).a));
            scene.Build();
            Assert.That(scene.GetComponentsInChildren<Camera>().Length, Is.EqualTo(1));

            var defaultOwner = new GameObject("Default Awake");
            try
            {
                var awakeScene = defaultOwner.AddComponent<G.ProceduralGridScene>();
                Assert.That(awakeScene.Grid, Is.Not.Null);
                Assert.That(awakeScene.Grid.GetComponent<MeshFilter>(), Is.Not.Null);
                Assert.That(awakeScene.Grid.Mesh.vertexCount, Is.EqualTo(66));
                Assert.That(awakeScene.GridMaterial, Is.Not.Null);
            }
            finally { Object.DestroyImmediate(defaultOwner); }
        }

        [UnityTest] public IEnumerator MB01_URPで色付き格子の複数画素を描画する()
        {
            var scene = G.ProceduralGridScene.Create(); owner = scene.gameObject;
            var target = new RenderTexture(128, 128, 24);
            var image = new Texture2D(128, 128, TextureFormat.RGB24, false);
            scene.ViewCamera.targetTexture = target;
            try
            {
                Assert.That(scene.GridMaterial.shader.isSupported, Is.True);
                for (int frame = 0; frame < 5; frame++) yield return null;
                RenderTexture previous = RenderTexture.active;
                try { RenderTexture.active = target; image.ReadPixels(new Rect(0, 0, 128, 128), 0, 0); image.Apply(); }
                finally { RenderTexture.active = previous; }
                Color[] pixels = image.GetPixels();
                int colored = pixels.Count(p => Mathf.Max(p.r, Mathf.Max(p.g, p.b)) - Mathf.Min(p.r, Mathf.Min(p.g, p.b)) > 0.15f && p.grayscale > 0.15f);
                Assert.That(colored, Is.GreaterThan(1500));
                Assert.That(pixels.Max(p => p.r) - pixels.Min(p => p.r), Is.GreaterThan(0.25f));
            }
            finally { scene.ViewCamera.targetTexture = null; Object.DestroyImmediate(target); Object.DestroyImmediate(image); }
        }
    }
}
