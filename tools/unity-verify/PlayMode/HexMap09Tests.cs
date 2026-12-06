using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.TerrainFeatures;
using Random = UnityEngine.Random;

namespace UnityVerify
{
    public sealed class HexMap09Tests
    {
        GameObject owner;
        Texture2D noise;
        Random.State randomState;

        [SetUp]
        public void SetUp() => randomState = Random.state;

        H.HexGrid Grid()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 09 test");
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
            Random.state = randomState;
        }

        static float[] Values(H.HexHash hash) => new[] { hash.A, hash.B, hash.C, hash.D, hash.E };

        [Test]
        public void HM09_同じ種は五つの値を再現し別の種で変わる()
        {
            H.HexMetrics.InitializeHashGrid(1234);
            float[] first = Values(H.HexMetrics.SampleHashGrid(new Vector3(12, 7, 20)));
            Assert.That(first.All(value => value >= 0 && value < 1), Is.True);
            H.HexMetrics.InitializeHashGrid(1234);
            Assert.That(Values(H.HexMetrics.SampleHashGrid(new Vector3(12, 0, 20))), Is.EqualTo(first));
            H.HexMetrics.InitializeHashGrid(5678);
            Assert.That(Values(H.HexMetrics.SampleHashGrid(new Vector3(12, 0, 20))), Is.Not.EqualTo(first));
        }

        [Test]
        public void HM09_四単位の箱を千二十四単位で繰り返し負の添字も盤内へ戻す()
        {
            H.HexMetrics.InitializeHashGrid(1234);
            float[] origin = Values(H.HexMetrics.SampleHashGrid(Vector3.zero));
            Assert.That(Values(H.HexMetrics.SampleHashGrid(new Vector3(3.9f, 99, 3.9f))), Is.EqualTo(origin));
            Assert.That(Values(H.HexMetrics.SampleHashGrid(new Vector3(1024, 0, 1024))), Is.EqualTo(origin));
            Assert.That(Values(H.HexMetrics.SampleHashGrid(new Vector3(-4, 0, -8))),
                Is.EqualTo(Values(H.HexMetrics.SampleHashGrid(new Vector3(1020, 0, 1016)))));
            Assert.That(Values(H.HexMetrics.SampleHashGrid(new Vector3(4, 0, 0))), Is.Not.EqualTo(origin));
        }

        [Test]
        public void HM09_配置表の作成でほかの処理が使う乱数の続きを変えない()
        {
            Random.InitState(812);
            Random.State before = Random.state;
            float expectedFirst = Random.value;
            float expectedSecond = Random.value;
            Random.state = before;
            H.HexMetrics.InitializeHashGrid(1234);
            Assert.That(Random.value, Is.EqualTo(expectedFirst));
            Assert.That(Random.value, Is.EqualTo(expectedSecond));
        }

        [Test]
        public void HM09_三段階の密度は大中小の境目を順に広げる()
        {
            Assert.That(H.HexMetrics.GetFeatureThresholds(0), Is.EqualTo(new[] { 0f, 0f, 0.4f }));
            Assert.That(H.HexMetrics.GetFeatureThresholds(1), Is.EqualTo(new[] { 0f, 0.4f, 0.6f }));
            Assert.That(H.HexMetrics.GetFeatureThresholds(2), Is.EqualTo(new[] { 0.4f, 0.6f, 0.8f }));
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[12];
            Vector3 position = Enumerable.Range(0, 256).Select(index => new Vector3(index * 4, 0, 0))
                .First(point => H.HexMetrics.SampleHashGrid(point).A >= 0.4f && H.HexMetrics.SampleHashGrid(point).A < 0.6f);
            H.HexFeatureManager features = grid.Chunks[0].Features;
            cell.UrbanLevel = 1;
            features.Clear();
            features.AddFeature(cell, position);
            Assert.That(features.FeatureContainer.childCount, Is.Zero);
            string variant = H.HexMetrics.SampleHashGrid(position).D < 0.5f ? "A" : "B";
            for (int level = 2; level <= 3; level++)
            {
                cell.UrbanLevel = level;
                features.Clear();
                features.AddFeature(cell, position);
                Assert.That(features.FeatureContainer.childCount, Is.EqualTo(1));
                Assert.That(features.FeatureContainer.GetChild(0).name, Is.EqualTo($"Urban {level - 1}{variant}(Clone)"));
            }
        }

        [Test]
        public void HM09_配置位置と向きを表から再現し作り直しで飾りが重ならない()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[12];
            cell.UrbanLevel = cell.FarmLevel = cell.PlantLevel = 3;
            grid.Flush();
            H.HexFeatureManager features = grid.Chunks[0].Features;
            Assert.That(features.FeatureContainer.childCount, Is.GreaterThan(0));
            Vector3[] positions = features.FeatureContainer.Cast<Transform>().Select(feature => feature.localPosition).ToArray();
            Quaternion[] rotations = features.FeatureContainer.Cast<Transform>().Select(feature => feature.localRotation).ToArray();
            grid.Refresh();
            Assert.That(features.FeatureContainer.childCount, Is.EqualTo(positions.Length));
            Assert.That(features.FeatureContainer.Cast<Transform>().Select(feature => feature.localPosition), Is.EqualTo(positions));
            Assert.That(features.FeatureContainer.Cast<Transform>().Select(feature => feature.localRotation), Is.EqualTo(rotations));
            foreach (Transform feature in features.FeatureContainer)
            {
                Assert.That(feature.localPosition.y, Is.EqualTo(feature.localScale.y * 0.5f).Within(0.00001f));
                Vector3 basePosition = feature.localPosition;
                basePosition.y = 0;
                float expectedYaw = H.HexMetrics.SampleHashGrid(basePosition).E * 360;
                Assert.That(Quaternion.Angle(feature.localRotation, Quaternion.Euler(0, expectedYaw, 0)), Is.LessThan(0.001f));
            }
            cell.WaterLevel = 1;
            grid.Flush();
            Assert.That(features.FeatureContainer.childCount, Is.Zero);
        }
        [Test]
        public void HM09_三種類を独立して塗り適用を外した密度と地形を保つ()
        {
            H.HexGrid grid = Grid();
            H.HexMapEditor editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.ApplyColor = false;
            editor.ApplyElevation = false;
            editor.SetApplyWaterLevel(false);
            editor.SetUrbanLevel(1);
            editor.SetFarmLevel(2);
            editor.SetPlantLevel(3);
            editor.ApplyUrbanLevel = editor.ApplyFarmLevel = editor.ApplyPlantLevel = true;
            H.HexCell cell = grid.Cells[12];
            editor.EditCell(cell);
            Assert.That(cell.UrbanLevel, Is.EqualTo(1));
            Assert.That(cell.FarmLevel, Is.EqualTo(2));
            Assert.That(cell.PlantLevel, Is.EqualTo(3));
            editor.ApplyUrbanLevel = editor.ApplyPlantLevel = false;
            editor.SetUrbanLevel(3);
            editor.SetFarmLevel(0);
            editor.SetPlantLevel(0);
            editor.EditCell(cell);
            Assert.That(cell.UrbanLevel, Is.EqualTo(1));
            Assert.That(cell.FarmLevel, Is.Zero);
            Assert.That(cell.PlantLevel, Is.EqualTo(3));
            Assert.That(cell.Elevation, Is.Zero);
            Assert.That(cell.WaterLevel, Is.Zero);
            Assert.That(cell.Color, Is.EqualTo(Color.white));
        }
    }
}
