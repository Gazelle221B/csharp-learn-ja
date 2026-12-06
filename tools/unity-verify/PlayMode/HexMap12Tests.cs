using System;
using System.IO;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.SavingAndLoading;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap12Tests
    {
        GameObject owner;
        Texture2D noise;
        string directory, file;

        [SetUp]
        public void SetUp()
        {
            directory = Path.Combine(Path.GetTempPath(), "hex-map-12-test-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(directory);
            file = Path.Combine(directory, "sample.map");
        }

        H.HexGrid Grid(int chunkWidth = 4, int chunkHeight = 3)
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 12 test");
            var grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(chunkWidth, chunkHeight, noiseTexture: noise);
            return grid;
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
            finally
            {
                Directory.Delete(directory, true);
            }
        }

        [Test]
        public void HM12_形式0は3304バイトで道と川を指定の位置へ書く()
        {
            H.HexGrid grid = Grid();
            H.HexCell road = grid.Cells[21];
            road.TerrainTypeIndex = 4;
            road.Elevation = 2;
            road.WaterLevel = 1;
            road.UrbanLevel = 3;
            road.FarmLevel = 2;
            road.PlantLevel = 1;
            road.Walled = true;
            road.GetNeighbor(H.HexDirection.E).Elevation = 1;
            road.GetNeighbor(H.HexDirection.W).Elevation = 1;
            road.AddRoad(H.HexDirection.E);
            road.AddRoad(H.HexDirection.W);
            grid.Cells[100].SetOutgoingRiver(H.HexDirection.NW);

            H.HexMapFile.Save(grid, file);
            byte[] bytes = File.ReadAllBytes(file);
            Assert.That(bytes.Length, Is.EqualTo(3304));
            Assert.That(bytes[..4], Is.EqualTo(new byte[] { 0, 0, 0, 0 }));
            Assert.That(bytes[(4 + 21 * 11)..(4 + 22 * 11)],
                Is.EqualTo(new byte[] { 4, 2, 1, 3, 2, 1, 0, 1, 0, 0, 18 }));
            Assert.That(bytes[4 + 100 * 11 + 9], Is.EqualTo(133));
            H.HexCoordinates opposite = grid.Cells[100].GetNeighbor(H.HexDirection.NW).Coordinates;
            int neighborIndex = opposite.X + opposite.Z / 2 + opposite.Z * 20;
            Assert.That(bytes[4 + neighborIndex * 11 + 8], Is.EqualTo(130));
        }

        [Test]
        public void HM12_塗り直した高さや地形と地物を元に戻してメッシュを再生成する()
        {
            H.HexGrid grid = Grid();
            H.HexCell landmark = grid.Cells[42];
            landmark.TerrainTypeIndex = 4;
            landmark.Elevation = 3;
            landmark.UrbanLevel = 2;
            landmark.FarmLevel = 1;
            landmark.PlantLevel = 3;
            landmark.SpecialIndex = 2;
            landmark.Walled = true;
            H.HexCell start = grid.Cells[108];
            start.SetOutgoingRiver(H.HexDirection.E);
            H.HexCell end = start.GetNeighbor(H.HexDirection.E);
            end.WaterLevel = 2;
            H.HexCell road = grid.Cells[62];
            road.AddRoad(H.HexDirection.E);
            H.HexMapFile.Save(grid, file);

            landmark.TerrainTypeIndex = 0;
            landmark.Elevation = 0;
            landmark.SpecialIndex = 0;
            landmark.Walled = false;
            landmark.UrbanLevel = landmark.FarmLevel = landmark.PlantLevel = 0;
            end.WaterLevel = 0;
            start.RemoveRiver();
            road.RemoveRoads();
            grid.Refresh();
            H.HexMapFile.Load(grid, file);

            Assert.That(landmark.TerrainTypeIndex, Is.EqualTo(4));
            Assert.That(landmark.Color, Is.EqualTo(new Color(0.68f, 0.37f, 0.32f)));
            Assert.That(landmark.Elevation, Is.EqualTo(3));
            Assert.That(landmark.Position.y, Is.EqualTo(9f).Within(0.001f));
            Assert.That(new[] { landmark.UrbanLevel, landmark.FarmLevel, landmark.PlantLevel },
                Is.EqualTo(new[] { 2, 1, 3 }));
            Assert.That(landmark.SpecialIndex, Is.EqualTo(2));
            Assert.That(landmark.Walled, Is.True);
            Assert.That(start.HasRiverThroughEdge(H.HexDirection.E), Is.True);
            Assert.That(end.HasRiverThroughEdge(H.HexDirection.W), Is.True);
            Assert.That(end.WaterSurfaceY, Is.EqualTo(4.5f));
            Assert.That(road.HasRoadThroughEdge(H.HexDirection.E), Is.True);
            Assert.That(road.GetNeighbor(H.HexDirection.E).HasRoadThroughEdge(H.HexDirection.W), Is.True);
            Assert.That(landmark.Chunk.Mesh.vertices, Has.Some.Matches<Vector3>(v => v.y >= 8.9f));
        }

        [Test]
        public void HM12_盤を書き換える前に長さ版セル値共有辺を検査する()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].TerrainTypeIndex = 3;
            grid.Cells[0].Elevation = 2;
            File.WriteAllBytes(file, new byte[3303]);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));

            byte[] bytes = new byte[3304];
            bytes[0] = 1;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));

            bytes[0] = 0;
            bytes[4 + 299 * 11] = 5;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));

            bytes[4 + 299 * 11] = 0;
            bytes[4 + 21 * 11 + 10] = 2;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));

            bytes[4 + 22 * 11 + 10] = 16;
            bytes[4 + 22 * 11 + 1] = 2;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));

            bytes[4 + 22 * 11 + 1] = 0;
            bytes[4 + 22 * 11 + 6] = 1;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));
            Assert.That(grid.Cells[0].TerrainTypeIndex, Is.EqualTo(3));
            Assert.That(grid.Cells[0].Elevation, Is.EqualTo(2));
        }

        [Test]
        public void HM12_直後に同じファイルを上書きし書けない値でも前の保存を残す()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].TerrainTypeIndex = 1;
            H.HexMapFile.Save(grid, file);
            H.HexMapFile.Load(grid, file);
            grid.Cells[0].TerrainTypeIndex = 2;
            H.HexMapFile.Save(grid, file);
            grid.Cells[0].Elevation = -1;
            Assert.Throws<OverflowException>(() => H.HexMapFile.Save(grid, file));
            Assert.That(Directory.GetFiles(directory), Is.EqualTo(new[] { file }));
            H.HexMapFile.Load(grid, file);
            Assert.That(grid.Cells[0].Elevation, Is.Zero);
            Assert.That(grid.Cells[0].TerrainTypeIndex, Is.EqualTo(2));
        }

        [Test]
        public void HM12_大きさを持たない形式0では20列15行の盤だけを受け付ける()
        {
            H.HexGrid grid = Grid(3, 4);
            Assert.That(grid.Cells.Length, Is.EqualTo(300));
            Assert.Throws<InvalidOperationException>(() => H.HexMapFile.Save(grid, file));
            Assert.That(File.Exists(file), Is.False);
            File.WriteAllBytes(file, new byte[3304]);
            Assert.Throws<InvalidOperationException>(() => H.HexMapFile.Load(grid, file));
        }
    }
}
