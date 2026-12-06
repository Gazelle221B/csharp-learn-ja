using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.TerrainTextures;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap14Tests
    {
        GameObject owner;
        Texture2D noise;
        string directory;

        [SetUp]
        public void SetUp()
        {
            directory = Path.Combine(Path.GetTempPath(), "hex-map-14-test-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(directory);
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 14 test");
        }

        H.HexGrid Grid()
        {
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(1, 1, noiseTexture: noise);
            return grid;
        }

        static List<Vector3> Types(Mesh mesh)
        {
            var types = new List<Vector3>();
            mesh.GetUVs(2, types);
            return types;
        }

        [TearDown]
        public void TearDown()
        {
            try
            {
                if (owner != null) Object.DestroyImmediate(owner);
                if (noise != null) Object.DestroyImmediate(noise);
                H.HexMetrics.NoiseSource = null;
            }
            finally { Directory.Delete(directory, true); }
        }

        [Test]
        public void HM14_セル中央は地形番号2を三枠へ渡して最初の重みだけを使う()
        {
            H.HexGrid grid = Grid();
            foreach (H.HexCell cell in grid.Cells) cell.TerrainTypeIndex = 2;
            grid.Refresh();
            Mesh mesh = grid.Mesh;
            List<Vector3> types = Types(mesh);
            Assert.That(types.Count, Is.EqualTo(mesh.vertexCount));
            Assert.That(types, Has.All.EqualTo(new Vector3(2, 2, 2)));
            Assert.That(mesh.colors.Take(12), Has.All.EqualTo(new Color(1, 0, 0)));
        }

        [Test]
        public void HM14_平らな共有辺の両側は同じ番号組と赤緑の重みを持つ()
        {
            H.HexGrid grid = Grid();
            grid.Cells[6].GetNeighbor(H.HexDirection.E).TerrainTypeIndex = 2;
            grid.Refresh();
            List<Vector3> types = Types(grid.Mesh);
            Color[] colors = grid.Mesh.colors;
            var indices = Enumerable.Range(0, types.Count).Where(i => types[i] == new Vector3(0, 2, 0)).ToArray();
            Assert.That(indices.Length, Is.GreaterThanOrEqualTo(16));
            Assert.That(indices.Any(i => colors[i] == new Color(1, 0, 0)), Is.True);
            Assert.That(indices.Any(i => colors[i] == new Color(0, 1, 0)), Is.True);
            Color midpoint = Color.Lerp(new Color(1, 0, 0), new Color(0, 1, 0), 0.5f);
            Assert.That(midpoint.r, Is.EqualTo(0.5f));
            Assert.That(midpoint.g, Is.EqualTo(0.5f));
        }

        [Test]
        public void HM14_三セルの角は三角形全体で番号024を保ち各頂点で一層を選ぶ()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[6];
            cell.GetNeighbor(H.HexDirection.NE).TerrainTypeIndex = 2;
            cell.GetNeighbor(H.HexDirection.E).TerrainTypeIndex = 4;
            grid.Refresh();
            Mesh mesh = grid.Mesh;
            List<Vector3> types = Types(mesh);
            Color[] colors = mesh.colors;
            int[] triangles = mesh.triangles;
            bool found = false;
            for (int i = 0; i < triangles.Length; i += 3)
            {
                int a = triangles[i], b = triangles[i + 1], c = triangles[i + 2];
                if (types[a] != new Vector3(0, 2, 4)) continue;
                Assert.That(types[b], Is.EqualTo(types[a]));
                Assert.That(types[c], Is.EqualTo(types[a]));
                if (colors[a] != new Color(1, 0, 0) || colors[b] != new Color(0, 1, 0) || colors[c] != new Color(0, 0, 1)) continue;
                Color center = (colors[a] + colors[b] + colors[c]) / 3f;
                Assert.That(center.r, Is.EqualTo(1f / 3f).Within(0.00001f));
                Assert.That(center.g, Is.EqualTo(1f / 3f).Within(0.00001f));
                Assert.That(center.b, Is.EqualTo(1f / 3f).Within(0.00001f));
                found = true;
            }
            Assert.That(found, Is.True, "The actual corner triangle must carry all three layers.");
        }

        [Test]
        public void HM14_段々と崖でも番号を混ぜず重みの合計1を保つ()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[6];
            H.HexCell east = cell.GetNeighbor(H.HexDirection.E);
            east.TerrainTypeIndex = 2;
            east.Elevation = 1;
            H.HexCell north = cell.GetNeighbor(H.HexDirection.NE);
            north.TerrainTypeIndex = 4;
            north.Elevation = 3;
            grid.Refresh();
            Mesh mesh = grid.Mesh;
            List<Vector3> types = Types(mesh);
            Color[] colors = mesh.colors;
            Assert.That(Enumerable.Range(0, types.Count).Any(i => types[i] == new Vector3(0, 2, 0) &&
                Mathf.Abs(colors[i].r - 0.8f) < 0.00001f && Mathf.Abs(colors[i].g - 0.2f) < 0.00001f), Is.True);
            int[] triangles = mesh.triangles;
            for (int i = 0; i < triangles.Length; i += 3)
            {
                Vector3 tuple = types[triangles[i]];
                Assert.That(types[triangles[i + 1]], Is.EqualTo(tuple));
                Assert.That(types[triangles[i + 2]], Is.EqualTo(tuple));
            }
            foreach (Color weight in colors)
                Assert.That(weight.r + weight.g + weight.b, Is.EqualTo(1f).Within(0.00001f));
        }

        [Test]
        public void HM14_保存した地形番号と盤の大きさを戻して模様を再生成する()
        {
            H.HexGrid grid = Grid();
            grid.Cells[6].TerrainTypeIndex = 4;
            string file = Path.Combine(directory, "textures.map");
            H.HexMapFile.Save(grid, file);
            grid.CreateMap(10, 10);
            H.HexMapFile.Load(grid, file);
            Assert.That(grid.Width, Is.EqualTo(5));
            Assert.That(grid.Height, Is.EqualTo(5));
            Assert.That(grid.Cells[6].TerrainTypeIndex, Is.EqualTo(4));
            Assert.That(Types(grid.Mesh), Has.Some.EqualTo(new Vector3(4, 4, 4)));
        }

        [Test]
        public void HM14_五層の配列画像をURP材質へ渡してワールド座標で読む()
        {
            H.HexGrid grid = Grid();
            Material material = grid.Chunks[0].Terrain.GetComponent<MeshRenderer>().sharedMaterial;
            var array = material.GetTexture("_MainTex") as Texture2DArray;
            Assert.That(array, Is.Not.Null);
            Assert.That(new[] { array.width, array.height, array.depth }, Is.EqualTo(new[] { 128, 128, 5 }));
            Assert.That(array.wrapMode, Is.EqualTo(TextureWrapMode.Repeat));
            Assert.That(array.mipmapCount, Is.GreaterThan(1));
            Assert.That(material.shader.name, Is.EqualTo("CSharpLearn/HexMap/TerrainTextures/Terrain"));
            Assert.That(material.GetFloat("_TextureScale"), Is.EqualTo(0.02f));
            Assert.That(material.shader.isSupported, Is.True);
            Color[] first = array.GetPixels(0);
            Assert.That(first.Select(c => c.r).Max() - first.Select(c => c.r).Min(), Is.GreaterThan(0.1f));
            string[] names = { "Sand", "Grass", "Slate", "Snow", "Clay" };
            for (int layer = 0; layer < 5; layer++)
            {
                Texture2D source = Resources.Load<Texture2D>("HexMapTerrainTextures/" + names[layer]);
                Color[] pixels = array.GetPixels(layer);
                float average = pixels.Average(pixel => pixel.r);
                Assert.That(average, Is.EqualTo(H.HexGrid.Palette[layer].r).Within(0.08f));
                Assert.That(pixels, Is.EqualTo(source.GetPixels()));
                Assert.That(pixels.All(pixel => pixel.a == 1f), Is.True);
            }
        }
    }
}
