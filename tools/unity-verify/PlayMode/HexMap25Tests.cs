using System.Collections;
using System.Linq;
using NUnit.Framework;
using TMPro;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using UnityEngine.UI;
using W = CSharpLearn.HexMap.WaterCycle;

namespace UnityVerify
{
    public sealed class HexMap25Tests : InputTestFixture
    {
        GameObject owner;
        W.HexGrid grid;
        W.HexMapGenerator generator;

        [SetUp]
        public override void Setup()
        {
            base.Setup();
            grid = W.HexMapScene.Build(2, 2, false, false);
            owner = grid.gameObject;
            generator = owner.GetComponent<W.HexMapGenerator>();
        }

        [TearDown]
        public override void TearDown()
        {
            Object.DestroyImmediate(owner);
            W.HexMetrics.NoiseSource = null;
            base.TearDown();
        }

        W.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];

        void SetFlatLand(int elevation)
        {
            foreach (var cell in grid.Cells)
            {
                cell.WaterLevel = 0;
                cell.Elevation = elevation;
            }
            generator.StartingMoisture = 0;
        }

        [Test]
        public void HM25_一巡目に六方向へ雲を送り水は低い隣と同じ高さの隣だけに送る()
        {
            SetFlatLand(3);
            var source = Cell(2, 2);
            source.Elevation = 2;
            source.WaterLevel = 3;
            Cell(3, 2).Elevation = 2;
            generator.CreateClimate(1);

            Assert.That(Cell(2, 1), Is.SameAs(source.GetNeighbor(W.HexDirection.SE)));
            Assert.That(Cell(3, 2), Is.SameAs(source.GetNeighbor(W.HexDirection.E)));
            Assert.That(generator.Climate[Cell(2, 1).Index].Clouds, Is.EqualTo(1f / 6f).Within(0.00001f));
            Assert.That(generator.Climate[Cell(1, 3).Index].Clouds, Is.EqualTo(1f / 24f).Within(0.00001f));
            Assert.That(generator.Climate[Cell(3, 2).Index].Moisture, Is.EqualTo(0.046875f).Within(0.00001f));
            Assert.That(generator.Climate[Cell(2, 1).Index].Moisture, Is.EqualTo(0.0234375f).Within(0.00001f));
            Assert.That(generator.Climate[source.Index].Moisture, Is.EqualTo(0.9609375f).Within(0.00001f));
            // The cloud sent east cannot advance another cell during the same cycle.
            Assert.That(generator.Climate[Cell(4, 2).Index].Clouds, Is.Zero);
            generator.EvolveClimateStep();
            Assert.That(generator.Climate[Cell(4, 2).Index].Clouds, Is.GreaterThan(0));
        }

        [Test]
        public void HM25_見た目の高さ8の上を越える南東向きの雲は高さ3より減る()
        {
            SetFlatLand(8);
            var source = Cell(2, 2);
            source.Elevation = 7;
            source.WaterLevel = 8;
            generator.CreateClimate(1);
            Assert.That(generator.Climate[Cell(2, 1).Index].Clouds, Is.EqualTo(4f / 81f).Within(0.00001f));

            SetFlatLand(3);
            source.Elevation = 2;
            source.WaterLevel = 3;
            generator.CreateClimate(1);
            Assert.That(generator.Climate[Cell(2, 1).Index].Clouds, Is.EqualTo(1f / 6f).Within(0.00001f));
        }

        [Test]
        public void HM25_生成の上限より高く塗ったセルから負の雲を配らない()
        {
            SetFlatLand(10);
            generator.StartingMoisture = 1;
            generator.CreateClimate(1);
            Assert.That(generator.Climate.All(value => value.Clouds == 0 && value.Moisture > 0), Is.True);
        }

        [Test]
        public void HM25_同じシードで高さと気候が再現し風の強さだけを変えると雲が変わる()
        {
            generator.UseFixedSeed = true;
            generator.Seed = 12345;
            generator.GenerateMap(40, 30);
            var heights = grid.Cells.Select(cell => cell.Elevation).ToArray();
            var climates = generator.Climate.ToArray();
            generator.GenerateMap(40, 30);

            Assert.That(grid.Cells.Length, Is.EqualTo(1200));
            Assert.That(generator.LandCellCount, Is.EqualTo(611));
            Assert.That(climates[620].Moisture, Is.EqualTo(0.097998f).Within(0.000001f));
            Assert.That(climates[620].Clouds, Is.EqualTo(0.116831f).Within(0.000001f));
            Assert.That(grid.Cells.Select(cell => cell.Elevation), Is.EqualTo(heights));
            Assert.That(generator.Climate.Select(value => (value.Clouds, value.Moisture)),
                Is.EqualTo(climates.Select(value => (value.Clouds, value.Moisture))));
            Assert.That(grid.Cells.All(cell => cell.IsUnderwater ? cell.TerrainTypeIndex == 2 : cell.TerrainTypeIndex != 2));

            generator.WindStrength = 1;
            generator.GenerateMap(40, 30);
            Assert.That(grid.Cells.Select(cell => cell.Elevation), Is.EqualTo(heights));
            Assert.That(generator.Climate[620].Moisture, Is.EqualTo(0.053237f).Within(0.000001f));
            Assert.That(generator.Climate.Select(value => value.Clouds), Is.Not.EqualTo(climates.Select(value => value.Clouds)));
        }

        [Test]
        public void HM25_80列60行で陸ができない設定でも一万回で止まる()
        {
            generator.ElevationMaximum = 2;
            generator.SinkProbability = 0;
            LogAssert.Expect(LogType.Warning, "Failed to use up 2400 land budget.");
            generator.GenerateMap(80, 60);
            Assert.That(generator.GenerationIterations, Is.EqualTo(10000));
            Assert.That(generator.RemainingLandBudget, Is.EqualTo(2400));
            Assert.That(generator.Climate.Count, Is.EqualTo(4800));
            Assert.That(grid.Cells.Any(cell => !cell.IsUnderwater), Is.False);
        }

        [UnityTest]
        public IEnumerator HM25_Newで中の地図を作りセルから表示ボタンへマウスで移動する()
        {
            Mouse mouse = InputSystem.AddDevice<Mouse>();
            Camera camera = owner.GetComponentInChildren<Camera>();
            var editor = owner.AddComponent<W.HexMapEditor>();
            editor.Grid = grid;
            editor.InputCamera = camera;
            editor.BuildControls();
            generator.UseFixedSeed = true;
            generator.Seed = 12345;
            yield return Click("New", mouse);
            yield return Click("Medium 40 x 30", mouse);
            Assert.That(grid.Cells.Length, Is.EqualTo(1200));
            Assert.That(editor.EditMode, Is.True);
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
            Assert.That(owner.GetComponentsInChildren<W.HexSearchHighlight>()
                .Any(outline => outline.color.a > 0 && outline.GetComponentInParent<Canvas>().enabled), Is.True);
            yield return Click("Climate", mouse);
            yield return Click("Moisture", mouse);
            Assert.That(generator.DisplayMode, Is.EqualTo(W.HexMapDisplayMode.Moisture));
            Assert.That(ScreenShows("column 20, row 15 = 0.098"), Is.True);
            var wind = owner.GetComponentsInChildren<TMP_InputField>().Single(field => field.name == "Wind strength");
            var originalClimate = generator.Climate[sample.Index];
            wind.text = "1";
            yield return Click("Run 40 cycles", mouse);
            Assert.That(generator.WindStrength, Is.EqualTo(1));
            var weakWind = generator.Climate[sample.Index];
            Assert.That((weakWind.Clouds, weakWind.Moisture), Is.Not.EqualTo((originalClimate.Clouds, originalClimate.Moisture)));
            Assert.That(weakWind.Moisture, Is.EqualTo(0.053237f).Within(0.000001f));
            Assert.That(ScreenShows("column 20, row 15 = 0.053"), Is.True);
            yield return Click("Clouds", mouse);
            Assert.That(generator.DisplayMode, Is.EqualTo(W.HexMapDisplayMode.Clouds));
            yield return Click("Terrain", mouse);
            Assert.That(generator.DisplayMode, Is.EqualTo(W.HexMapDisplayMode.Terrain));
            yield return Click("Close", mouse);

            var edited = Cell(2, 2);
            editor.ApplyElevation = true;
            editor.SetApplyWaterLevel(true);
            editor.SetElevation(-2);
            editor.SetWaterLevel(3);
            camera.transform.SetPositionAndRotation(edited.Position + Vector3.up * 200, Quaternion.Euler(90, 0, 0));
            yield return ClickAt(camera.WorldToScreenPoint(edited.Position), mouse);
            Assert.That(editor.SelectedCell, Is.EqualTo(82));
            Assert.That(edited.Elevation, Is.EqualTo(-2));
            Assert.That(edited.WaterLevel, Is.EqualTo(3));
            Assert.That(edited.IsUnderwater, Is.True);

            Gamepad pad = InputSystem.AddDevice<Gamepad>();
            Press(pad.rightStickButton, queueEventOnly: true);
            yield return null;
            Assert.That(pad.rightStickButton.isPressed, Is.True);
            Press(pad.leftStickButton, queueEventOnly: true);
            yield return null;
            Assert.That(editor.Menu.IsOpen, Is.True);
            Release(pad.leftStickButton, queueEventOnly: true);
            yield return null;
            Release(pad.rightStickButton, queueEventOnly: true);
            yield return null;
            Assert.That(EventSystem.current.currentSelectedGameObject.name, Is.EqualTo("Moisture"));
            Press(pad.buttonSouth, queueEventOnly: true);
            yield return null;
            Assert.That(generator.DisplayMode, Is.EqualTo(W.HexMapDisplayMode.Moisture));
            Release(pad.buttonSouth, queueEventOnly: true);
            yield return null;
            Press(pad.buttonEast, queueEventOnly: true);
            yield return null;
            Assert.That(editor.Menu.IsOpen, Is.False);
            Release(pad.buttonEast, queueEventOnly: true);
        }

        bool ScreenShows(string value) => owner.GetComponentsInChildren<TextMeshProUGUI>()
            .Any(text => text.transform.parent.name == "Map menu" && text.text.Contains(value));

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
