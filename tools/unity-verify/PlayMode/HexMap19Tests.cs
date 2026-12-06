using System;
using System.Linq;
using System.Collections;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.AnimatingMovement;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap19Tests : InputTestFixture
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid grid;

        [SetUp]
        public override void Setup()
        {
            base.Setup();
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 19 test");
            grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(1, 1, noiseTexture: noise);
        }

        [TearDown]
        public override void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
            base.TearDown();
        }

        H.HexCell Cell(int column, int row = 2) => grid.Cells[column + row * grid.Width];
        H.HexUnit Unit(H.HexCell cell, float orientation = 90f)
        {
            H.HexUnit unit = grid.CreateUnit(cell, orientation);
            unit.TravelPaused = true;
            return unit;
        }
        static void Position(Vector3 actual, Vector3 expected) =>
            Assert.That(Vector3.Distance(actual, expected), Is.LessThan(0.001f));

        [Test]
        public void HM19_二次曲線の半分は3点の四分の一と半分と四分の一を足す()
        {
            Vector3 a = new(0, 0, 0), b = new(10, 0, 0), c = new(15, 0, 8.660254f);
            Position(H.Bezier.GetPoint(a, b, c, 0.5f), new Vector3(8.75f, 0, 2.1650635f));
            Position(H.Bezier.GetDerivative(a, b, c, 0.5f), new Vector3(15, 0, 8.660254f));
            Position(H.Bezier.GetPoint(a, b, c, 0f), a);
            Position(H.Bezier.GetPoint(a, b, c, 1f), c);
        }

        [UnityTest]
        public IEnumerator HM19_マウスで駒を選び右クリックすると道筋を消した後もコルーチンで到着する()
        {
            owner.transform.position = new Vector3(10000f, 0f, 10000f);
            H.HexCell start = Cell(1), goal = Cell(3);
            H.HexUnit unit = Unit(start);
            var cameraObject = new GameObject("Test input camera", typeof(Camera));
            cameraObject.transform.SetParent(owner.transform, false);
            Camera camera = cameraObject.GetComponent<Camera>();
            camera.transform.position = Cell(2).transform.position + Vector3.up * 100f;
            camera.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            camera.orthographic = true;
            camera.orthographicSize = 60f;
            camera.farClipPlane = 200f;
            var overlay = owner.AddComponent<H.HexSearchOverlay>();
            overlay.Initialize(grid, camera, false);
            typeof(H.HexMapSearch).GetProperty("Overlay", System.Reflection.BindingFlags.Instance |
                System.Reflection.BindingFlags.NonPublic).SetValue(grid.Search, overlay);
            var game = owner.AddComponent<H.HexGameUI>();
            game.Grid = grid;
            game.InputCamera = camera;
            grid.Refresh();
            yield return null;
            Physics.SyncTransforms();
            Vector2 startScreen = camera.WorldToScreenPoint(start.transform.position);
            Assert.That(grid.GetCell(camera.ScreenPointToRay(startScreen)), Is.SameAs(start), "The camera ray must hit this test map.");
            Mouse mouse = InputSystem.AddDevice<Mouse>();
            Set(mouse.position, startScreen);
            Press(mouse.leftButton);
            yield return null;
            Assert.That(game.SelectedUnit, Is.SameAs(unit));
            Release(mouse.leftButton);
            Set(mouse.position, (Vector2)camera.WorldToScreenPoint(goal.transform.position));
            yield return null;
            Assert.That(grid.Search.GetPath().Count, Is.EqualTo(3));
            Press(mouse.rightButton);
            yield return null;
            Release(mouse.rightButton);
            Assert.That(start.Unit, Is.Null);
            Assert.That(goal.Unit, Is.SameAs(unit));
            Assert.That(unit.Location, Is.SameAs(goal));
            Position(unit.transform.localPosition, start.Position);
            Assert.That(grid.Search.GetPath(), Is.Empty);
            Assert.That(grid.Search.StartCell, Is.SameAs(goal));
            overlay.Refresh();
            Transform marker = owner.GetComponentsInChildren<RectTransform>(true)
                .Single(rect => rect.name == "Moving unit selection");
            Assert.That(marker.gameObject.activeSelf, Is.True);
            Vector3 markerStart = marker.position;
            unit.TravelPaused = false;
            float deadline = Time.realtimeSinceStartup + 3f;
            bool sawIntermediatePosition = false;
            while (unit.IsTraveling && Time.realtimeSinceStartup < deadline)
            {
                yield return null;
                sawIntermediatePosition |= Vector3.Distance(unit.transform.localPosition, start.Position) > 1f &&
                    Vector3.Distance(unit.transform.localPosition, goal.Position) > 1f;
            }
            Assert.That(sawIntermediatePosition, Is.True);
            Position(unit.transform.localPosition, goal.Position);
            Assert.That(unit.IsTraveling, Is.False);
            overlay.Refresh();
            Assert.That(marker.gameObject.activeSelf, Is.False);
            Assert.That(Vector3.Distance(marker.position, markerStart), Is.GreaterThan(1f));
        }

        [Test]
        public void HM19_隣り合うセルの境目を結ぶ曲線の途中と進む向きが数値で合う()
        {
            H.HexUnit unit = Unit(Cell(1));
            unit.Travel(new[] { Cell(1), Cell(2), Cell(2, 3) });
            unit.AdvanceTravel(unit.RotationDuration + 0.375f);
            Position(unit.transform.localPosition, new Vector3(33.558485f, 0f, 31.875f));
            Vector3 direction = new Vector3(12.990381f, 0f, 7.5f).normalized;
            Assert.That(Vector3.Dot(unit.transform.forward, direction), Is.GreaterThan(0.99999f));
            Assert.That(unit.transform.up.y, Is.EqualTo(1f).Within(0.0001f));
        }

        [Test]
        public void HM19_350度から30度へ最短で回り初めの20度に九分の一秒かかる()
        {
            H.HexCell start = Cell(1), goal = start.GetNeighbor(H.HexDirection.NE);
            H.HexUnit unit = Unit(start, 350f);
            unit.Travel(new[] { start, goal });
            Assert.That(unit.RotationDuration, Is.EqualTo(40f / 180f).Within(0.0001f));
            unit.AdvanceTravel(1f / 9f);
            Assert.That(Mathf.Abs(Mathf.DeltaAngle(unit.Orientation, 10f)), Is.LessThan(0.001f));
            Position(unit.transform.localPosition, start.Position);
            unit.AdvanceTravel(1f / 9f + 0.125f);
            Position(unit.transform.localPosition, Vector3.Lerp(start.Position, goal.Position, 0.125f));
        }

        [Test]
        public void HM19_長い一フレームでも区間をまたいだ時間を失わず全通過セルを通知する()
        {
            H.HexCell[] path = { Cell(0), Cell(1), Cell(2), Cell(3) };
            H.HexUnit unit = Unit(path[0]);
            var visited = new System.Collections.Generic.List<H.HexCell>();
            unit.TravelCellChanged += visited.Add;
            unit.Travel(path);
            unit.AdvanceTravel(0.1f);
            unit.AdvanceTravel(0.525f);
            Vector3 split = unit.transform.localPosition;
            Position(split, Cell(2).Position);
            Assert.That(visited, Is.EqualTo(path.Take(3)));
            unit.AdvanceTravel(10f);
            Assert.That(visited, Is.EqualTo(path));
            Position(unit.transform.localPosition, path[^1].Position);
            Assert.That(unit.IsTraveling, Is.False);
            Assert.That(unit.Orientation, Is.EqualTo(90f).Within(0.001f));
        }

        [Test]
        public void HM19_不正な道筋は占有を壊さず無効化と再移動は前の移動を片付ける()
        {
            H.HexUnit unit = Unit(Cell(0));
            Assert.Throws<ArgumentException>(() => unit.Travel(new[] { Cell(0), Cell(3) }));
            Assert.That(Cell(0).Unit, Is.SameAs(unit));
            unit.Travel(new[] { Cell(0), Cell(1), Cell(2) });
            unit.AdvanceTravel(0.1f);
            unit.Travel(new[] { Cell(2), Cell(3), Cell(4) });
            Assert.That(Cell(2).Unit, Is.Null);
            Position(unit.transform.localPosition, Cell(2).Position);
            unit.AdvanceTravel(0.1f);
            unit.enabled = false;
            Assert.That(unit.IsTraveling, Is.False);
            Position(unit.transform.localPosition, Cell(4).Position);
            Assert.That(Cell(4).Unit, Is.SameAs(unit));
            unit.enabled = true;
            grid.RemoveUnit(unit);
            Assert.That(Cell(4).Unit, Is.Null);
            Assert.That(grid.Units, Is.Empty);
        }
    }
}
