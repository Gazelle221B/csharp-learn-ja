using System;
using System.Collections;
using System.IO;
using System.Linq;
using System.Reflection;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using UnityEngine.UI;
using TMPro;
using H = CSharpLearn.HexMap.RegionsAndErosion;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap24Tests : InputTestFixture
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid grid;
        H.HexMapGenerator generator;
        [SetUp]
        public override void Setup()
        {
            base.Setup();
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 24 test");
            grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(1, 1, noiseTexture: noise);
            generator = owner.AddComponent<H.HexMapGenerator>();
            generator.Grid = grid;
        }
        [TearDown]
        public override void TearDown()
        {
            Object.DestroyImmediate(owner);
            Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
            base.TearDown();
        }
        H.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
        object Invoke(string name, params object[] values) => typeof(H.HexMapGenerator)
            .GetMethod(name, BindingFlags.Instance | BindingFlags.NonPublic).Invoke(generator, values);

        [Test]
        public void HM24_同じシードと設定で1200セルの高さと模様が再現し乱数の続きを変えない()
        {
            UnityEngine.Random.InitState(812);
            var state = UnityEngine.Random.state;
            float expectedNext = UnityEngine.Random.value;
            UnityEngine.Random.state = state;
            generator.GenerateMap(40, 30);
            int[] heights = grid.Cells.Select(cell => cell.Elevation).ToArray();
            int[] textures = grid.Cells.Select(cell => cell.TerrainTypeIndex).ToArray();
            Assert.That(UnityEngine.Random.value, Is.EqualTo(expectedNext));
            generator.GenerateMap(40, 30);
            Assert.That(grid.Cells.Select(cell => cell.Elevation), Is.EqualTo(heights));
            Assert.That(grid.Cells.Select(cell => cell.TerrainTypeIndex), Is.EqualTo(textures));
            // Water level 3: the seabed is blue (2); land from elevation 3 is 0, 1, 4, then 3.
            Assert.That(textures, Is.EqualTo(heights.Select(height =>
                height < 3 ? 2 : height == 3 ? 0 : height == 4 ? 1 : height == 5 ? 4 : 3)));
            Assert.That(heights.Min(), Is.GreaterThanOrEqualTo(-2));
            Assert.That(heights.Max(), Is.LessThanOrEqualTo(8));
            Assert.That(grid.Cells.All(cell => cell.WaterLevel == 3 && cell.SearchPhase == 0), Is.True);
            Assert.That(grid.EditMode, Is.True);
        }
        [Test]
        public void HM24_四領域の開始範囲は幅40高さ30境界5で具体的な四角になる()
        {
            generator.RegionCount = 4;
            generator.ErosionPercentage = 0;
            generator.GenerateMap(40, 30);
            var regions = (IList)typeof(H.HexMapGenerator).GetField("regions", BindingFlags.Instance | BindingFlags.NonPublic).GetValue(generator);
            int[][] expected = { new[] {5,15,5,10}, new[] {25,35,5,10}, new[] {25,35,20,25}, new[] {5,15,20,25} };
            Assert.That(regions.Count, Is.EqualTo(4));
            for (int i = 0; i < 4; i++)
            {
                object region = regions[i];
                Assert.That(new[] {"xMin", "xMax", "zMin", "zMax"}.Select(name => (int)region.GetType().GetField(name).GetValue(region)), Is.EqualTo(expected[i]));
            }
            Assert.That(generator.LandCellCount, Is.EqualTo(600));
        }
        [Test]
        public void HM24_侵食100で高さの合計を保って全ての二段以上の崖をなくす()
        {
            generator.ErosionPercentage = 0;
            generator.GenerateMap(40, 30);
            int total = grid.Cells.Sum(cell => cell.Elevation);
            int cliffs = grid.Cells.Count(cell => (bool)Invoke("IsErodible", cell));
            Assert.That(cliffs, Is.GreaterThan(0));
            generator.ErosionPercentage = 100;
            generator.GenerateMap(40, 30);
            Assert.That(grid.Cells.Sum(cell => cell.Elevation), Is.EqualTo(total));
            Assert.That(grid.Cells.Count(cell => (bool)Invoke("IsErodible", cell)), Is.Zero);
            foreach (var cell in grid.Cells) cell.Elevation = 1;
            Cell(4, 4).Elevation = 4;
            int fixtureTotal = grid.Cells.Sum(cell => cell.Elevation);
            Invoke("ErodeLand");
            Assert.That(grid.Cells.Sum(cell => cell.Elevation), Is.EqualTo(fixtureTotal));
            Assert.That(Cell(4, 4).Elevation, Is.EqualTo(2));
            Assert.That(grid.Cells.Count(cell => cell.Elevation == 2), Is.EqualTo(3));
        }
        [Test]
        public void HM24_負の標高を形式4で戻し形式0から3も従来の標高で読む()
        {
            generator.GenerateMap(20, 15);
            Cell(2, 2).Elevation = -2;
            string path = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString("N") + ".map");
            try
            {
                H.HexMapFile.Save(grid, path);
                Cell(2, 2).Elevation = 7;
                H.HexMapFile.Load(grid, path);
                Assert.That(Cell(2, 2).Elevation, Is.EqualTo(-2));
                Assert.That(H.HexMapFile.FormatVersion, Is.EqualTo(4));
                for (int version = 0; version <= 3; version++)
                {
                    using (var writer = new BinaryWriter(File.Create(path)))
                    {
                        writer.Write(version);
                        if (version >= 1) { writer.Write(20); writer.Write(15); }
                        for (int i = 0; i < 300; i++)
                        {
                            writer.Write((byte)0); writer.Write((byte)2);
                            for (int field = 2; field < 11; field++) writer.Write((byte)0);
                            if (version >= 3) writer.Write((byte)1);
                        }
                        if (version >= 2) writer.Write(0);
                    }
                    H.HexMapFile.Load(grid, path);
                    Assert.That(Cell(2, 2).Elevation, Is.EqualTo(2));
                    Assert.That(Cell(2, 2).IsExplored, Is.EqualTo(version >= 3));
                }
            }
            finally { File.Delete(path); }
        }
        [Test]
        public void HM24_80かける60でも陸を作れない設定は一万回で止まる()
        {
            generator.ElevationMaximum = 0;
            generator.SinkProbability = 0;
            LogAssert.Expect(LogType.Warning, "Failed to use up 2400 land budget.");
            generator.GenerateMap(80, 60);
            Assert.That(generator.GenerationIterations, Is.EqualTo(10000));
            Assert.That(generator.RemainingLandBudget, Is.EqualTo(2400));
            Assert.That(generator.LandCellCount, Is.Zero);
        }
        [UnityTest]
        public IEnumerator HM24_盤からNewと地図生成へマウスを動かして押し左から三下から三の高さを編集する()
        {
            Mouse mouse = InputSystem.AddDevice<Mouse>();
            var cameraObject = new GameObject("Generation UI camera", typeof(Camera));
            cameraObject.transform.SetParent(owner.transform, false);
            Camera camera = cameraObject.GetComponent<Camera>();
            camera.transform.position = Cell(2, 2).Position + Vector3.up * 200;
            camera.transform.rotation = Quaternion.Euler(90, 0, 0);
            camera.orthographic = true;
            camera.orthographicSize = 100;
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.InputCamera = camera;
            editor.BuildControls();
            Set(mouse.position, (Vector2)camera.WorldToScreenPoint(Cell(2, 2).Position));
            yield return null;
            yield return Click("New", mouse);
            Assert.That(editor.Menu.IsOpen, Is.True);
            Assert.That(owner.GetComponentsInChildren<TMP_InputField>().Single(input => input.name == "Seed").text, Is.EqualTo("12345"));
            owner.GetComponentsInChildren<TMP_InputField>().Single(input => input.name == "Regions").text = "4";
            owner.GetComponentsInChildren<TMP_InputField>().Single(input => input.name == "Erosion %").text = "0";
            yield return Click("Medium 40 x 30", mouse);
            Assert.That(editor.Menu.IsOpen, Is.False);
            Assert.That(grid.Cells.Length, Is.EqualTo(1200));
            Assert.That(editor.EditMode, Is.True);
            Assert.That(generator.LandCellCount, Is.EqualTo(600));
            int originalElevationSum = grid.Cells.Sum(cell => cell.Elevation);
            yield return Click("New", mouse);
            owner.GetComponentsInChildren<TMP_InputField>().Single(input => input.name == "Erosion %").text = "100";
            yield return Click("Medium 40 x 30", mouse);
            Assert.That(generator.RegionCount, Is.EqualTo(4));
            Assert.That(generator.ErosionPercentage, Is.EqualTo(100));
            Assert.That(grid.Cells.Sum(cell => cell.Elevation), Is.EqualTo(originalElevationSum));
            Assert.That(grid.Cells.Count(cell => (bool)Invoke("IsErodible", cell)), Is.Zero);
            editor.SetElevation(-2);
            editor.SetWaterLevel(3);
            Assert.That(Cell(2, 2).Elevation, Is.Not.EqualTo(-2));
            yield return ClickAt(camera.WorldToScreenPoint(Cell(2, 2).Position), mouse);
            Assert.That(editor.SelectedCell, Is.EqualTo(2 + 2 * grid.Width));
            Assert.That(Cell(2, 2).Elevation, Is.EqualTo(-2));
            Assert.That(Cell(2, 2).WaterLevel, Is.EqualTo(3));
            Assert.That(grid.GetCell(H.HexCoordinates.FromOffsetCoordinates(2, 2)), Is.SameAs(Cell(2, 2)));
            yield return Click("New", mouse);
            Assert.That(owner.GetComponentsInChildren<TextMeshProUGUI>().Any(text => text.text.Contains("land cells / 1200")), Is.True);
        }
        IEnumerator Click(string name, Mouse mouse)
        {
            Canvas.ForceUpdateCanvases();
            Button button = owner.GetComponentsInChildren<Button>().Single(value => value.name == name);
            Vector2 target = RectTransformUtility.WorldToScreenPoint(null, button.GetComponent<RectTransform>().position);
            yield return ClickAt(target, mouse);
        }
        IEnumerator ClickAt(Vector2 target, Mouse mouse)
        {
            Vector2 start = mouse.position.ReadValue();
            for (int i = 1; i <= 8; i++)
            {
                Set(mouse.position, Vector2.Lerp(start, target, i / 8f));
                yield return null;
            }
            Press(mouse.leftButton);
            yield return null;
            Release(mouse.leftButton);
            yield return null;
        }
    }
}
