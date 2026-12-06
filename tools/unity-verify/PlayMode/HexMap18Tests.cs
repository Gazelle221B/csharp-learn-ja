using System;
using System.IO;
using System.Linq;
using NUnit.Framework;
using TMPro;
using UnityEngine;
using UnityEngine.UI;
using H = CSharpLearn.HexMap.Units;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap18Tests
    {
        GameObject owner;
        Texture2D noise;
        string directory, file;

        [SetUp]
        public void SetUp()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 18 test");
            directory = Path.Combine(Path.GetTempPath(), "hex-map-18-test-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(directory);
            file = Path.Combine(directory, "units.map");
        }

        H.HexGrid Grid()
        {
            var grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(1, 1, noiseTexture: noise);
            return grid;
        }

        static H.HexCell Cell(H.HexGrid grid, int column, int row = 2) => grid.Cells[column + row * grid.Width];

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
        public void HM18_同じセルへ二体を置かず標高3へ上げると足元が高さ9に付いてくる()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = Cell(grid, 2);
            H.HexUnit unit = grid.CreateUnit(cell, 135f);
            Assert.That(unit, Is.Not.Null);
            Assert.That(unit.Location, Is.SameAs(cell));
            Assert.That(cell.Unit, Is.SameAs(unit));
            Assert.That(grid.Units, Is.EqualTo(new[] { unit }));
            Assert.That(unit.transform.parent, Is.SameAs(grid.transform));
            Assert.That(Quaternion.Angle(unit.transform.localRotation, Quaternion.Euler(0, 135, 0)), Is.LessThan(0.001f));
            Assert.That(grid.CreateUnit(cell), Is.Null);
            Assert.That(grid.Units.Count, Is.EqualTo(1));
            cell.Elevation = 3;
            Assert.That(unit.transform.localPosition, Is.EqualTo(cell.Position));
            Assert.That(unit.transform.localPosition.y, Is.EqualTo(9f).Within(0.001));
        }

        [Test]
        public void HM18_削除すると占有を解き新しい盤へ替えると全ユニットを外す()
        {
            H.HexGrid grid = Grid();
            H.HexCell first = Cell(grid, 1), second = Cell(grid, 3);
            H.HexUnit removed = grid.CreateUnit(first);
            grid.RemoveUnit(removed);
            Assert.That(first.Unit, Is.Null);
            Assert.That(grid.Units, Is.Empty);
            Assert.That(grid.CreateUnit(first), Is.Not.Null);
            grid.CreateUnit(second);
            Assert.That(grid.Units.Count, Is.EqualTo(2));
            Assert.That(grid.CreateMap(10, 10), Is.True);
            Assert.That(grid.Units, Is.Empty);
            Assert.That(grid.Cells.All(cell => cell.Unit == null), Is.True);
        }

        [Test]
        public void HM18_占有セルを避けて選択した一体を動かし前の場所と道筋を空にする()
        {
            H.HexGrid grid = Grid();
            H.HexCell start = Cell(grid, 1), blocked = Cell(grid, 2), goal = Cell(grid, 3);
            H.HexUnit moving = grid.CreateUnit(start, 45f);
            H.HexUnit obstacle = grid.CreateUnit(blocked);
            var game = owner.AddComponent<H.HexGameUI>();
            game.Grid = grid;
            game.SelectUnit(start);
            game.PreviewPath(blocked);
            Assert.That(grid.Search.GoalReached, Is.False);
            Assert.That(moving.IsValidDestination(blocked), Is.False);
            game.PreviewPath(goal);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(grid.Search.GetPath().Contains(blocked), Is.False);
            Assert.That(goal.Distance, Is.EqualTo(15));
            game.MoveSelectedUnit();
            Assert.That(start.Unit, Is.Null);
            Assert.That(goal.Unit, Is.SameAs(moving));
            Assert.That(moving.Location, Is.SameAs(goal));
            Assert.That(moving.transform.localPosition, Is.EqualTo(goal.Position));
            Assert.That(blocked.Unit, Is.SameAs(obstacle));
            Assert.That(grid.Search.GetPath(), Is.Empty);
            game.SelectUnit(start);
            Assert.That(game.SelectedUnit, Is.Null);
        }

        [Test]
        public void HM18_選んだ駒のセルに印が付き行き先を外しても移動しても駒に付いていく()
        {
            H.HexGrid grid = Grid();
            H.HexCell start = Cell(grid, 1), goal = Cell(grid, 3);
            grid.CreateUnit(start);
            var game = owner.AddComponent<H.HexGameUI>();
            game.Grid = grid;
            game.SelectUnit(start);
            Assert.That(grid.Search.StartCell, Is.SameAs(start));
            game.PreviewPath(goal);
            game.PreviewPath(null);
            Assert.That(grid.Search.StartCell, Is.SameAs(start));
            Assert.That(grid.Search.GoalCell, Is.Null);
            game.PreviewPath(goal);
            game.MoveSelectedUnit();
            Assert.That(grid.Search.StartCell, Is.SameAs(goal));
            Assert.That(grid.Search.GoalCell, Is.Null);
            game.SelectUnit(start);
            Assert.That(grid.Search.StartCell, Is.Null);
        }

        [Test]
        public void HM18_Clearを押すと選択と盤の印と画面の表示が消え駒は残る()
        {
            H.HexGrid grid = Grid();
            H.HexUnit unit = grid.CreateUnit(Cell(grid, 1));
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            editor.SetEditMode(false);
            editor.GameUI.SelectUnit(unit.Location);
            string Status() => Object.FindObjectsByType<TextMeshProUGUI>()
                .Single(text => text.text.StartsWith("Units ")).text;
            Assert.That(Status(), Does.Contain("Selected " + unit.Location.Coordinates));
            Object.FindObjectsByType<Button>().Single(button => button.name == "Clear").onClick.Invoke();
            Assert.That(editor.GameUI.SelectedUnit, Is.Null);
            Assert.That(grid.Search.StartCell, Is.Null);
            Assert.That(Status(), Does.Contain("Selected none"));
            Assert.That(grid.Units, Is.EqualTo(new[] { unit }));
        }

        [Test]
        public void HM18_形式2はセル群の後に二体の座標と向きを書いて復元する()
        {
            H.HexGrid grid = Grid();
            H.HexCell first = Cell(grid, 1), second = Cell(grid, 4, 3);
            first.Elevation = 2;
            grid.CreateUnit(first, 37.5f);
            grid.CreateUnit(second, 225f);
            H.HexMapFile.Save(grid, file);
            using (var reader = new BinaryReader(File.OpenRead(file)))
            {
                Assert.That(reader.ReadInt32(), Is.EqualTo(2));
                Assert.That(reader.ReadInt32(), Is.EqualTo(5));
                Assert.That(reader.ReadInt32(), Is.EqualTo(5));
                reader.BaseStream.Position = 12 + 25 * 11;
                Assert.That(reader.ReadInt32(), Is.EqualTo(2));
                Assert.That(reader.ReadInt32(), Is.EqualTo(first.Coordinates.X));
                Assert.That(reader.ReadInt32(), Is.EqualTo(first.Coordinates.Z));
                Assert.That(reader.ReadSingle(), Is.EqualTo(37.5f));
                Assert.That(reader.BaseStream.Length, Is.EqualTo(315));
            }
            grid.CreateMap(10, 10);
            H.HexMapFile.Load(grid, file);
            Assert.That(grid.Cells.Length, Is.EqualTo(25));
            Assert.That(grid.Units.Count, Is.EqualTo(2));
            Assert.That(Cell(grid, 1).Unit.Orientation, Is.EqualTo(37.5f));
            Assert.That(Cell(grid, 1).Unit.transform.localPosition.y, Is.EqualTo(6f).Within(0.001));
            Assert.That(Cell(grid, 4, 3).Unit.Orientation, Is.EqualTo(225f));
        }

        [Test]
        public void HM18_ユニットを持たない旧形式0と1を読み今いるユニットを片付ける()
        {
            H.HexGrid grid = Grid();
            foreach (int version in new[] { 1, 0 })
            {
                grid.CreateUnit(Cell(grid, 1));
                int width = version == 0 ? 20 : 5, height = version == 0 ? 15 : 5;
                using (var writer = new BinaryWriter(File.Create(file)))
                {
                    writer.Write(version);
                    if (version == 1) { writer.Write(width); writer.Write(height); }
                    byte[] cells = new byte[width * height * 11];
                    cells[22 * 11] = 2;
                    cells[22 * 11 + 1] = 3;
                    writer.Write(cells);
                }
                H.HexMapFile.Load(grid, file);
                Assert.That(new[] { grid.Width, grid.Height }, Is.EqualTo(new[] { width, height }));
                Assert.That(grid.Units, Is.Empty);
                Assert.That(grid.Cells[22].TerrainTypeIndex, Is.EqualTo(2));
                Assert.That(grid.Cells[22].Elevation, Is.EqualTo(3));
            }
        }

        [Test]
        public void HM18_同じ座標の二体と途中で切れた保存ファイルを盤の交換前に弾く()
        {
            H.HexGrid grid = Grid();
            H.HexCell[] original = grid.Cells;
            H.HexCell occupied = Cell(grid, 1);
            H.HexUnit unit = grid.CreateUnit(occupied, 80f);
            occupied.TerrainTypeIndex = 3;
            using (var writer = new BinaryWriter(File.Create(file)))
            {
                writer.Write(2); writer.Write(5); writer.Write(5);
                writer.Write(new byte[25 * 11]);
                writer.Write(2);
                for (int i = 0; i < 2; i++)
                {
                    writer.Write(occupied.Coordinates.X);
                    writer.Write(occupied.Coordinates.Z);
                    writer.Write(0f);
                }
            }
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));
            byte[] incomplete = File.ReadAllBytes(file)[..^1];
            File.WriteAllBytes(file, incomplete);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));
            Assert.That(grid.Cells, Is.SameAs(original));
            Assert.That(occupied.TerrainTypeIndex, Is.EqualTo(3));
            Assert.That(occupied.Unit, Is.SameAs(unit));
            Assert.That(grid.Units, Is.EqualTo(new[] { unit }));
        }
    }
}
