using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using C = CSharpLearn.MeshBasics.RoundedCube;

namespace UnityVerify
{
    public sealed class MeshBasics02Tests
    {
        GameObject owner;
        [TearDown] public void TearDown() { if (owner != null) Object.DestroyImmediate(owner); }

        C.RoundedCube Cube(int x = 6, int y = 4, int z = 5, float radius = 1f)
        {
            owner = new GameObject("Mesh Basics 02 test");
            var cube = owner.AddComponent<C.RoundedCube>();
            cube.xSize = x; cube.ySize = y; cube.zSize = z; cube.roundness = radius; cube.Generate();
            return cube;
        }

        [Test] public void MB02_異なる辺長でも外殻の公式と重複のない輪を保つ()
        {
            var cube = Cube();
            Assert.That(cube.Mesh.vertexCount, Is.EqualTo(150));
            foreach (Vector3Int size in new[] { new Vector3Int(2, 2, 2), new Vector3Int(3, 5, 7) })
            {
                cube.xSize = size.x; cube.ySize = size.y; cube.zSize = size.z; cube.Generate();
                int expected = 8 + (size.x + size.y + size.z - 3) * 4 + ((size.x - 1) * (size.y - 1) + (size.x - 1) * (size.z - 1) + (size.y - 1) * (size.z - 1)) * 2;
                Assert.That(cube.Mesh.vertexCount, Is.EqualTo(expected));
                Assert.That(cube.Mesh.colors32.Select(p => new Vector3Int(p.r, p.g, p.b)).Distinct().Count(), Is.EqualTo(expected));
            }
        }

        [Test] public void MB02_角と辺と面を内側ボックスから同じ半径に押し出す()
        {
            Mesh mesh = Cube().Mesh;
            Vector3[] positions = mesh.vertices, normals = mesh.normals;
            Color32[] coordinates = mesh.colors32;
            for (int i = 0; i < positions.Length; i++)
            {
                Color32 p = coordinates[i];
                var inner = new Vector3(Mathf.Clamp(p.r, 1f, 5f), Mathf.Clamp(p.g, 1f, 3f), Mathf.Clamp(p.b, 1f, 4f));
                Assert.That(Vector3.Distance(positions[i], inner), Is.EqualTo(1f).Within(0.00001f));
                Assert.That(normals[i].magnitude, Is.EqualTo(1f).Within(0.00001f));
                Assert.That(Vector3.Distance(positions[i] - inner, normals[i]), Is.LessThan(0.00001f));
            }
            Assert.That(Vector3.Distance(positions[0], Vector3.one * (1f - 1f / Mathf.Sqrt(3f))), Is.LessThan(0.00001f));
            int face = System.Array.FindIndex(coordinates, p => p.r == 3 && p.g == 2 && p.b == 0);
            Assert.That(positions[face], Is.EqualTo(new Vector3(3f, 2f, 0f)));
        }

        [Test] public void MB02_cubeUVの整数座標と輪から蓋への順番を保持する()
        {
            Color32[] uv = Cube().Mesh.colors32;
            Assert.That(uv[0], Is.EqualTo(new Color32(0, 0, 0, 0)));
            Assert.That(uv[6], Is.EqualTo(new Color32(6, 0, 0, 0)));
            Assert.That(uv[11], Is.EqualTo(new Color32(6, 0, 5, 0)));
            Assert.That(uv[22], Is.EqualTo(new Color32(0, 1, 0, 0)));
            Assert.That(uv[110], Is.EqualTo(new Color32(1, 4, 1, 0)));
            Assert.That(uv[130], Is.EqualTo(new Color32(1, 0, 1, 0)));
        }

        [Test] public void MB02_三サブメッシュの索引数と全三角形の外向きを検査する()
        {
            Mesh mesh = Cube().Mesh;
            Assert.That(mesh.subMeshCount, Is.EqualTo(3));
            CollectionAssert.AreEqual(new[] { 288, 240, 360 }, Enumerable.Range(0, 3).Select(i => mesh.GetTriangles(i).Length));
            Vector3[] positions = mesh.vertices;
            int[] triangles = mesh.triangles;
            var center = new Vector3(3f, 2f, 2.5f);
            for (int i = 0; i < triangles.Length; i += 3)
            {
                Vector3 a = positions[triangles[i]], b = positions[triangles[i + 1]], c = positions[triangles[i + 2]];
                Assert.That(Vector3.Dot(Vector3.Cross(b - a, c - a), (a + b + c) / 3f - center), Is.GreaterThan(0f));
            }
        }

        [Test] public void MB02_三箱と十二カプセルの中心と境界と最近点が形に合う()
        {
            var cube = Cube();
            BoxCollider[] boxes = owner.GetComponents<BoxCollider>();
            CapsuleCollider[] capsules = owner.GetComponents<CapsuleCollider>();
            Assert.That(boxes.Length, Is.EqualTo(3)); Assert.That(capsules.Length, Is.EqualTo(12));
            foreach (BoxCollider box in boxes) Assert.That(box.center, Is.EqualTo(new Vector3(3f, 2f, 2.5f)));
            CollectionAssert.AreEquivalent(new[] { new Vector3(6, 2, 3), new Vector3(4, 4, 3), new Vector3(4, 2, 5) }, boxes.Select(b => b.size));
            foreach (int axis in new[] { 0, 1, 2 }) Assert.That(capsules.Count(c => c.direction == axis), Is.EqualTo(4));
            Physics.SyncTransforms();
            var bounds = new Bounds(new Vector3(3f, 2f, 2.5f), Vector3.zero);
            foreach (Collider collider in owner.GetComponents<Collider>()) bounds.Encapsulate(collider.bounds);
            Assert.That(Vector3.Distance(bounds.min, Vector3.zero), Is.LessThan(0.0001f));
            Assert.That(Vector3.Distance(bounds.max, new Vector3(6f, 4f, 5f)), Is.LessThan(0.0001f));
            foreach (Vector3 vertex in cube.Mesh.vertices)
                Assert.That(owner.GetComponents<Collider>().Min(c => Vector3.Distance(c.ClosestPoint(vertex), vertex)), Is.LessThan(0.0001f));
            cube.Generate();
            Assert.That(owner.GetComponents<Collider>().Length, Is.EqualTo(15));
        }

        [UnityTest] public IEnumerator MB02_URP実描画で青橙緑の三面が見える()
        {
            var scene = C.RoundedCubeScene.Create(); owner = scene.gameObject;
            var target = new RenderTexture(192, 192, 24);
            var image = new Texture2D(192, 192, TextureFormat.RGB24, false);
            scene.ViewCamera.targetTexture = target;
            try
            {
                foreach (Material material in scene.Materials) Assert.That(material.shader.isSupported, Is.True);
                for (int frame = 0; frame < 5; frame++) yield return null;
                RenderTexture previous = RenderTexture.active;
                try { RenderTexture.active = target; image.ReadPixels(new Rect(0, 0, 192, 192), 0, 0); image.Apply(); }
                finally { RenderTexture.active = previous; }
                Color[] pixels = image.GetPixels();
                Assert.That(pixels.Count(p => p.b > p.r * 1.5f && p.b > p.g * 1.2f && p.b > 0.2f), Is.GreaterThan(150));
                Assert.That(pixels.Count(p => p.r > p.g * 1.5f && p.r > p.b * 1.5f && p.r > 0.2f), Is.GreaterThan(100));
                Assert.That(pixels.Count(p => p.g > p.r * 1.5f && p.g > p.b * 1.2f && p.g > 0.2f), Is.GreaterThan(100));
            }
            finally { scene.ViewCamera.targetTexture = null; Object.DestroyImmediate(target); Object.DestroyImmediate(image); }
        }

        [Test] public void MB02_通常起動のAwakeで150頂点と3材質と15コライダーを作る()
        {
            var defaultOwner = new GameObject("Default RoundedCube Awake");
            try
            {
                var awakeScene = defaultOwner.AddComponent<C.RoundedCubeScene>();
                Assert.That(awakeScene.Cube, Is.Not.Null);
                Assert.That(awakeScene.Cube.Mesh.vertexCount, Is.EqualTo(150));
                Assert.That(awakeScene.Materials.Length, Is.EqualTo(3));
                Assert.That(awakeScene.Cube.GetComponents<Collider>().Length, Is.EqualTo(15));
            }
            finally { Object.DestroyImmediate(defaultOwner); }
        }
    }
}
