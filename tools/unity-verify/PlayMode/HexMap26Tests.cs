using System.Collections;
using System.Linq;
using NUnit.Framework;
using TMPro;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using UnityEngine.UI;
using B = CSharpLearn.HexMap.BiomesAndRivers;

namespace UnityVerify
{
    public sealed class HexMap26Tests : InputTestFixture
    {
        GameObject owner;
        B.HexGrid grid;
        B.HexMapGenerator generator;

        [SetUp]
        public override void Setup()
        {
            base.Setup();
            grid = B.HexMapScene.Build(2, 2, false, false);
            owner = grid.gameObject;
            generator = owner.GetComponent<B.HexMapGenerator>();
        }

        [TearDown]
        public override void TearDown()
        {
            Object.DestroyImmediate(owner);
            B.HexMetrics.NoiseSource = null;
            base.TearDown();
        }

        B.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
        void PrepareRiverChannel(int endElevation)
        {
            foreach (var cell in grid.Cells)
            {
                cell.WaterLevel = 3;
                cell.Elevation = 8;
            }
            Cell(2, 2).Elevation = 5;
            Cell(3, 2).Elevation = 4;
            Cell(4, 2).Elevation = endElevation;
            generator.ExtraLakeProbability = 0;
        }

        [Test]
        public void HM26_標高5から4と2へ東に二辺をつなぎ海まで三セルを数える()
        {
            PrepareRiverChannel(2);
            Assert.That(generator.CreateRiver(Cell(2, 2)), Is.EqualTo(3));
            Assert.That(Cell(2, 2).OutgoingRiver, Is.EqualTo(B.HexDirection.E));
            Assert.That(Cell(3, 2).IncomingRiver, Is.EqualTo(B.HexDirection.W));
            Assert.That(Cell(3, 2).OutgoingRiver, Is.EqualTo(B.HexDirection.E));
            Assert.That(Cell(4, 2).IncomingRiver, Is.EqualTo(B.HexDirection.W));
            Assert.That(Cell(4, 2).IsUnderwater, Is.True);
            Assert.That(Cell(4, 2).HasOutgoingRiver, Is.False);
            Assert.That(grid.Cells.Count(cell => cell.HasRiver), Is.EqualTo(3));
        }

        [Test]
        public void HM26_標高4のくぼみの水位を最低の隣5まで上げて湖を作る()
        {
            PrepareRiverChannel(8);
            var basin = Cell(3, 2);
            Assert.That(basin.IsUnderwater, Is.False);
            Assert.That(generator.CreateRiver(Cell(2, 2)), Is.EqualTo(2));
            Assert.That(basin.Elevation, Is.EqualTo(4));
            Assert.That(basin.WaterLevel, Is.EqualTo(5));
            Assert.That(basin.HasIncomingRiver, Is.True);
            Assert.That(basin.HasOutgoingRiver, Is.False);
            Assert.That(basin.IsUnderwater, Is.True);
        }

        [Test]
        public void HM26_両半球の中央は暖かく同じ行でも標高6では温度が半分になる()
        {
            Assert.That(grid.CreateMap(40, 30), Is.True);
            generator.TemperatureJitter = 0;
            var equator = Cell(2, 15);
            var summit = Cell(3, 15);
            var bottom = Cell(2, 0);
            var top = Cell(2, 29);
            equator.Elevation = bottom.Elevation = top.Elevation = 3;
            summit.Elevation = 6;

            Assert.That(generator.DetermineTemperature(equator), Is.EqualTo(1f));
            Assert.That(generator.DetermineTemperature(summit), Is.EqualTo(0.5f));
            Assert.That(generator.DetermineTemperature(bottom), Is.Zero);
            Assert.That(generator.DetermineTemperature(top), Is.EqualTo(1f / 15f).Within(0.00001f));
            generator.Hemisphere = B.HexMapGenerator.HemisphereMode.North;
            Assert.That(generator.DetermineTemperature(bottom), Is.EqualTo(1f));
            generator.Hemisphere = B.HexMapGenerator.HemisphereMode.South;
            Assert.That(generator.DetermineTemperature(bottom), Is.Zero);
        }

        [Test]
        public void HM26_気温と水分が境目に等しいと次の帯の模様と植物を選ぶ()
        {
            var cell = Cell(2, 5);
            cell.Elevation = 3;
            generator.TemperatureJitter = 0;
            generator.LowTemperature = generator.HighTemperature = 0.099f;
            generator.StartingMoisture = 0.28f;
            generator.CreateClimate(0);
            generator.SetTerrainType();
            Assert.That((cell.TerrainTypeIndex, cell.PlantLevel), Is.EqualTo((3, 0)));

            generator.LowTemperature = generator.HighTemperature = 0.1f;
            generator.SetTerrainType();
            Assert.That((cell.TerrainTypeIndex, cell.PlantLevel), Is.EqualTo((4, 1)));

            generator.LowTemperature = generator.HighTemperature = 0.3f;
            generator.StartingMoisture = 0.85f;
            generator.CreateClimate(0);
            generator.SetTerrainType();
            Assert.That((cell.TerrainTypeIndex, cell.PlantLevel), Is.EqualTo((1, 2)));
        }

        [Test]
        public void HM26_川と植物と地形が同じシードで再現し陸には青い模様が付かない()
        {
            generator.UseFixedSeed = true;
            generator.Seed = 12345;
            generator.GenerateMap(40, 30);
            var first = grid.Cells.Select(cell => (cell.Elevation, cell.WaterLevel, cell.TerrainTypeIndex,
                cell.PlantLevel, cell.HasIncomingRiver, cell.IncomingRiver, cell.HasOutgoingRiver, cell.OutgoingRiver)).ToArray();
            generator.GenerateMap(40, 30);

            Assert.That(grid.Cells.Select(cell => (cell.Elevation, cell.WaterLevel, cell.TerrainTypeIndex,
                cell.PlantLevel, cell.HasIncomingRiver, cell.IncomingRiver, cell.HasOutgoingRiver, cell.OutgoingRiver)), Is.EqualTo(first));
            Assert.That(generator.GeneratedLandCellCount, Is.EqualTo(600));
            Assert.That(generator.LandCellCount, Is.EqualTo(608));
            Assert.That(grid.Cells.Count(cell => cell.HasRiver), Is.EqualTo(61));
            Assert.That(generator.DetermineTemperature(Cell(20, 15)), Is.EqualTo(0.177906f).Within(0.000001f));
            Assert.That(grid.Cells.Any(cell => cell.TerrainTypeIndex == 1 && cell.PlantLevel > 0), Is.True);
            foreach (var cell in grid.Cells.Where(cell => !cell.IsUnderwater))
            {
                Assert.That(cell.TerrainTypeIndex, Is.EqualTo(0).Or.EqualTo(1).Or.EqualTo(3).Or.EqualTo(4));
                if (cell.TerrainTypeIndex == 3) Assert.That(cell.PlantLevel, Is.Zero);
            }
            // Open sea is blue; the pale texture never appears under water.
            Assert.That(grid.Cells.Any(cell => cell.IsUnderwater && cell.Elevation < 2), Is.True);
            foreach (var cell in grid.Cells.Where(cell => cell.IsUnderwater))
            {
                Assert.That(cell.TerrainTypeIndex, Is.Not.EqualTo(3));
                if (cell.Elevation < 2) Assert.That(cell.TerrainTypeIndex, Is.EqualTo(2));
            }
        }

        [UnityTest]
        public IEnumerator HM26_盤から温度の表示へマウスで移動し川の割合を0にして再生成する()
        {
            Mouse mouse = InputSystem.AddDevice<Mouse>();
            Camera camera = owner.GetComponentInChildren<Camera>();
            var editor = owner.AddComponent<B.HexMapEditor>();
            editor.Grid = grid;
            editor.InputCamera = camera;
            editor.BuildControls();
            generator.UseFixedSeed = true;
            generator.Seed = 12345;
            yield return Click("New", mouse);
            yield return Click("Medium 40 x 30", mouse);
            Assert.That(grid.Cells.Length, Is.EqualTo(1200));
            Assert.That(grid.Cells.Any(cell => cell.HasRiver), Is.True);
            editor.ApplyColor = false;
            editor.ApplyElevation = false;
            editor.SetApplyWaterLevel(false);

            var sample = Cell(20, 15);
            camera.orthographic = true;
            camera.orthographicSize = 90;
            camera.transform.SetPositionAndRotation(sample.Position + Vector3.up * 200, Quaternion.Euler(90, 0, 0));
            yield return null;
            yield return ClickAt(camera.WorldToScreenPoint(sample.Position), mouse);
            Assert.That(editor.SelectedCell, Is.EqualTo(620));
            yield return Click("Climate", mouse);
            yield return Click("Temperature", mouse);
            Assert.That(generator.DisplayMode, Is.EqualTo(B.HexMapDisplayMode.Temperature));
            Assert.That(owner.GetComponentsInChildren<TextMeshProUGUI>().Any(text =>
                text.text.StartsWith("Temperature | dark = 0") && text.text.Contains("column 20, row 15 = 0.178")), Is.True);
            yield return Click("Terrain", mouse);
            Assert.That(generator.DisplayMode, Is.EqualTo(B.HexMapDisplayMode.Terrain));
            yield return Click("Close", mouse);
            yield return Click("New", mouse);
            TMP_InputField riverPercentage = owner.GetComponentsInChildren<TMP_InputField>().Single(input => input.name == "River %");
            riverPercentage.text = "0";
            yield return Click("Medium 40 x 30", mouse);
            Assert.That(generator.RiverPercentage, Is.Zero);
            Assert.That(grid.Cells.Any(cell => cell.HasRiver), Is.False);
            Assert.That(editor.EditMode, Is.True);
        }

        IEnumerator Click(string name, Mouse mouse)
        {
            Canvas.ForceUpdateCanvases();
            Button button = owner.GetComponentsInChildren<Button>().Single(value => value.name == name);
            yield return ClickAt(RectTransformUtility.WorldToScreenPoint(null, button.transform.position), mouse);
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
