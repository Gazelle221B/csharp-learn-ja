using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.MoreFeatures;

namespace UnityVerify
{
    public sealed class HexMap11Tests
    {
        GameObject owner;
        Texture2D noise;

        H.HexGrid Grid()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 11 test");
            var grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(1, 1, null, noise);
            return grid;
        }

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }

        [Test]
        public void HM11_壁を一単位埋め塔を水平な角だけに置く()
        {
            H.HexGrid grid = Grid();
            Assert.That(H.HexMetrics.WallLerp(Vector3.zero, new Vector3(4, 3, 8)),
                Is.EqualTo(new Vector3(2, 0, 4)));
            Assert.That(H.HexMetrics.WallHeight, Is.EqualTo(4));
            H.HexCell pivot = grid.Cells[12], left = grid.Cells[13], right = grid.Cells[17];
            pivot.Walled = true;
            H.HexFeatureManager features = grid.Chunks[0].Features;
            float x = Enumerable.Range(0, 256).Select(i => i * 4f).First(value =>
                H.HexMetrics.SampleHashGrid(new Vector3(value + 4f / 3f, 0, 4f / 3f)).E < 0.5f);
            Vector3 a = new Vector3(x, 0, 0), b = a + Vector3.right * 4, c = a + Vector3.forward * 4;
            features.Clear();
            features.AddWall(a, pivot, b, left, c, right);
            features.Apply();
            Assert.That(features.WallMesh.Mesh.vertexCount, Is.EqualTo(12));
            Assert.That(features.WallMesh.Mesh.vertices.Min(v => v.y), Is.EqualTo(-1));
            Assert.That(features.WallMesh.Mesh.vertices.Max(v => v.y), Is.EqualTo(3));
            Assert.That(features.FeatureContainer.childCount, Is.EqualTo(1));
            Transform tower = features.FeatureContainer.GetChild(0);
            Assert.That(tower.localPosition, Is.EqualTo(new Vector3(x + 1, -1, 1)));
            Assert.That(Vector3.Dot(tower.right, new Vector3(-1, 0, 1).normalized), Is.GreaterThan(0.9999f));
            right.Elevation = 1;
            features.Clear();
            features.AddWall(a, pivot, b, left, c + Vector3.up * 3, right);
            Assert.That(features.FeatureContainer.childCount, Is.Zero);
            right.Elevation = 0;
            x = Enumerable.Range(0, 256).Select(i => i * 4f).First(value =>
                H.HexMetrics.SampleHashGrid(new Vector3(value + 4f / 3f, 0, 4f / 3f)).E >= 0.5f);
            a = new Vector3(x, 0, 0);
            features.Clear();
            features.AddWall(a, pivot, a + Vector3.right * 4, left, a + Vector3.forward * 4, right);
            Assert.That(features.FeatureContainer.childCount, Is.Zero);
        }

        [Test]
        public void HM11_橋を両岸の中点に置き十単位の長さに合わせる()
        {
            H.HexGrid grid = Grid();
            H.HexFeatureManager features = grid.Chunks[0].Features;
            features.Clear();
            features.AddBridge(Vector3.zero, new Vector3(6, 0, 8));
            Assert.That(features.FeatureContainer.childCount, Is.EqualTo(1));
            Transform bridge = features.FeatureContainer.GetChild(0);
            Assert.That(bridge.localPosition, Is.EqualTo(new Vector3(3, 0, 4)));
            Assert.That(bridge.localScale.x, Is.EqualTo(1));
            Assert.That(bridge.localScale.y, Is.EqualTo(1));
            Assert.That(bridge.localScale.z, Is.EqualTo(10f / 7f).Within(0.00001f));
            Assert.That(Vector3.Distance(bridge.forward, new Vector3(0.6f, 0, 0.8f)), Is.LessThan(0.00001f));
        }

        static int Bridges(H.HexGrid grid) => grid.Chunks[0].Features.FeatureContainer.Cast<Transform>()
            .Count(child => child.name.StartsWith("Bridge"));

        [Test]
        public void HM11_直線と曲がった川の両岸に道があるとき橋を一本作る()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[12];
            cell.GetNeighbor(H.HexDirection.W).SetOutgoingRiver(H.HexDirection.E);
            cell.SetOutgoingRiver(H.HexDirection.E);
            cell.AddRoad(H.HexDirection.NE);
            grid.Flush();
            Assert.That(Bridges(grid), Is.Zero);
            cell.AddRoad(H.HexDirection.SW);
            grid.Flush();
            Assert.That(Bridges(grid), Is.EqualTo(1));
            grid.Refresh();
            Assert.That(Bridges(grid), Is.EqualTo(1));
            cell.RemoveRiver();
            cell.RemoveRoads();
            cell.GetNeighbor(H.HexDirection.SW).SetOutgoingRiver(H.HexDirection.NE);
            cell.SetOutgoingRiver(H.HexDirection.E);
            cell.AddRoad(H.HexDirection.SE);
            cell.AddRoad(H.HexDirection.NW);
            grid.Flush();
            Assert.That(Bridges(grid), Is.EqualTo(1));
            cell.GetNeighbor(H.HexDirection.SE).RemoveRoads();
            grid.Flush();
            Assert.That(Bridges(grid), Is.Zero);
        }

        [Test]
        public void HM11_特別な建物一個を普通の飾りに優先し水中では表示しない()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[12];
            cell.UrbanLevel = cell.FarmLevel = cell.PlantLevel = 3;
            string[] names = { "Castle", "Ziggurat", "Megaflora" };
            for (int index = 1; index <= 3; index++)
            {
                cell.SpecialIndex = index;
                grid.Flush();
                Transform container = grid.Chunks[0].Features.FeatureContainer;
                Assert.That(container.childCount, Is.EqualTo(1));
                Transform special = container.GetChild(0);
                Assert.That(special.name, Does.StartWith(names[index - 1]));
                Assert.That(special.localPosition, Is.EqualTo(cell.Position));
                Assert.That(Quaternion.Angle(special.localRotation,
                    Quaternion.Euler(0, 360 * H.HexMetrics.SampleHashGrid(cell.Position).E, 0)), Is.LessThan(0.001f));
            }
            cell.WaterLevel = 1;
            grid.Flush();
            Assert.That(grid.Chunks[0].Features.FeatureContainer.childCount, Is.Zero);
            Assert.That(cell.SpecialIndex, Is.EqualTo(3));
            cell.WaterLevel = 0;
            grid.Flush();
            Assert.That(grid.Chunks[0].Features.FeatureContainer.childCount, Is.EqualTo(1));
        }

        [Test]
        public void HM11_特別な建物は道を消し川は両セルの建物を消す()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[12], neighbor = cell.GetNeighbor(H.HexDirection.E);
            cell.AddRoad(H.HexDirection.E);
            Assert.That(neighbor.HasRoadThroughEdge(H.HexDirection.W), Is.True);
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.ApplyColor = editor.ApplyElevation = false;
            editor.SetApplyWaterLevel(false);
            editor.SetSpecialIndex(1);
            editor.ApplySpecialIndex = true;
            editor.EditCell(cell);
            Assert.That(cell.SpecialIndex, Is.EqualTo(1));
            Assert.That(cell.HasRoads, Is.False);
            Assert.That(neighbor.HasRoads, Is.False);
            neighbor.AddRoad(H.HexDirection.W);
            Assert.That(cell.HasRoads, Is.False);
            editor.ApplySpecialIndex = false;
            editor.SetSpecialIndex(3);
            editor.EditCell(cell);
            Assert.That(cell.SpecialIndex, Is.EqualTo(1));
            neighbor.SpecialIndex = 2;
            cell.SetOutgoingRiver(H.HexDirection.E);
            Assert.That(cell.SpecialIndex, Is.Zero);
            Assert.That(neighbor.SpecialIndex, Is.Zero);
            cell.SpecialIndex = neighbor.SpecialIndex = 3;
            Assert.That(cell.IsSpecial, Is.False);
            Assert.That(neighbor.IsSpecial, Is.False);
            cell.RemoveRiver();
            cell.SpecialIndex = 3;
            Assert.That(cell.IsSpecial, Is.True);
        }
    }
}
