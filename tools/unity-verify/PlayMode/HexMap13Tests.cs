using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.ManagingMaps;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap13Tests
    {
        GameObject owner;
        Texture2D noise;
        string directory, file;
        H.HexGrid Grid()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 13 test");
            var grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(noiseTexture: noise);
            return grid;
        }
        [SetUp]
        public void SetUp()
        {
            directory = Path.Combine(Path.GetTempPath(), "hex-map-13-test-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(directory);
            file = Path.Combine(directory, "sample.map");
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
        public void HM13_セル数で盤を作り直し旧区画を無効にし不正な寸法は盤を保つ()
        {
            H.HexGrid grid = Grid();
            H.HexGridChunk oldChunk = grid.Chunks[0];
            H.HexCell oldCell = grid.Cells[0];
            oldCell.Elevation = 3;
            Assert.That(grid.CreateMap(40, 30), Is.True);
            Assert.That(grid.Cells.Length, Is.EqualTo(1200));
            Assert.That(grid.Chunks.Length, Is.EqualTo(48));
            Assert.That(oldChunk.gameObject.activeSelf, Is.False);
            Assert.That(oldCell.gameObject.activeSelf, Is.False);
            Assert.That(grid.Cells[0].Elevation, Is.Zero);
            Assert.That(grid.Cells[1199].Coordinates.Z, Is.EqualTo(29));
            H.HexCell[] cells = grid.Cells;
            Assert.That(grid.CreateMap(21, 15), Is.False);
            Assert.That(grid.CreateMap(20, 0), Is.False);
            Assert.That(grid.CreateMap(int.MaxValue, int.MaxValue), Is.False);
            Assert.That(grid.Cells, Is.SameAs(cells));
        }
        [Test]
        public void HM13_形式1は寸法を12バイトの見出しに書き違う大きさへ復元する()
        {
            H.HexGrid grid = Grid();
            grid.Cells[146].TerrainTypeIndex = 4;
            grid.Cells[146].Elevation = 3;
            grid.Cells[21].AddRoad(H.HexDirection.E);
            grid.Cells[100].SetOutgoingRiver(H.HexDirection.NW);
            H.HexMapFile.Save(grid, file);
            byte[] bytes = File.ReadAllBytes(file);
            Assert.That(bytes.Length, Is.EqualTo(3312));
            Assert.That(bytes[..12], Is.EqualTo(new byte[] { 1, 0, 0, 0, 20, 0, 0, 0, 15, 0, 0, 0 }));
            Assert.That(bytes[1618], Is.EqualTo(4));
            grid.CreateMap(40, 30);
            H.HexMapFile.Load(grid, file);
            Assert.That(new[] { grid.Width, grid.Height, grid.Cells.Length, grid.Chunks.Length }, Is.EqualTo(new[] { 20, 15, 300, 12 }));
            Assert.That(grid.Cells[146].TerrainTypeIndex, Is.EqualTo(4));
            Assert.That(grid.Cells[146].Position.y, Is.EqualTo(9).Within(0.001));
            Assert.That(grid.Cells[21].HasRoadThroughEdge(H.HexDirection.E), Is.True);
            Assert.That(grid.Cells[100].HasRiverThroughEdge(H.HexDirection.NW), Is.True);
            grid.CreateMap(40, 30);
            grid.Cells[1199].TerrainTypeIndex = 3;
            H.HexMapFile.Save(grid, file);
            Assert.That(new FileInfo(file).Length, Is.EqualTo(13212));
            grid.CreateMap(20, 15);
            H.HexMapFile.Load(grid, file);
            Assert.That(grid.Cells.Length, Is.EqualTo(1200));
            Assert.That(grid.Cells[1199].TerrainTypeIndex, Is.EqualTo(3));
        }
        [Test]
        public void HM13_寸法のない形式0も20列15行として読み込む()
        {
            H.HexGrid grid = Grid();
            byte[] bytes = new byte[3304];
            bytes[4 + 42 * 11] = 2;
            bytes[4 + 42 * 11 + 1] = 3;
            File.WriteAllBytes(file, bytes);
            grid.CreateMap(10, 10);
            H.HexMapFile.Load(grid, file);
            Assert.That(new[] { grid.Width, grid.Height }, Is.EqualTo(new[] { 20, 15 }));
            Assert.That(grid.Cells[42].TerrainTypeIndex, Is.EqualTo(2));
            Assert.That(grid.Cells[42].Elevation, Is.EqualTo(3));
        }
        [Test]
        public void HM13_壊れた版寸法セル共有辺を盤の交換前に弾く()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].TerrainTypeIndex = 3;
            H.HexCell[] original = grid.Cells;
            byte[] bytes = new byte[1112];
            bytes[0] = 1; bytes[4] = 10; bytes[8] = 10;
            bytes[12 + 99 * 11] = 5;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));
            bytes[12 + 99 * 11] = 0;
            bytes[12 + 21 * 11 + 10] = 2;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));
            bytes[4] = 11;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));
            bytes[0] = 2;
            File.WriteAllBytes(file, bytes);
            Assert.Throws<InvalidDataException>(() => H.HexMapFile.Load(grid, file));
            Assert.That(grid.Cells, Is.SameAs(original));
            Assert.That(grid.Cells[0].TerrainTypeIndex, Is.EqualTo(3));
        }
        [Test]
        public void HM13_名前順の一覧から選び保存読み込み削除できパスの抜け道を弾く()
        {
            H.HexGrid grid = Grid();
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            var menu = owner.AddComponent<H.HexMapMenu>();
            menu.Initialize(editor);
            menu.DirectoryPath = directory;
            menu.SelectMap("Beta");
            grid.Cells[0].TerrainTypeIndex = 2;
            menu.SaveSelected();
            menu.SelectMap("Alpha");
            grid.Cells[0].TerrainTypeIndex = 4;
            menu.SaveSelected();
            Assert.That(menu.MapNames, Is.EqualTo(new[] { "Alpha", "Beta" }));
            menu.SelectMap("Beta");
            menu.LoadSelected();
            Assert.That(grid.Cells[0].TerrainTypeIndex, Is.EqualTo(2));
            menu.DeleteSelected();
            Assert.That(menu.MapNames, Is.EqualTo(new[] { "Alpha" }));
            Assert.That(File.Exists(Path.Combine(directory, "Beta.map")), Is.False);
            Assert.Throws<ArgumentException>(() => menu.GetPath("../outside"));
            Assert.Throws<ArgumentException>(() => menu.GetPath(""));
            Assert.Throws<ArgumentException>(() => menu.GetPath("C:\\outside"));
        }
        [Test]
        public void HM13_メニューを取り消すと選択を保ち直前のセルから道を引かない()
        {
            H.HexGrid grid = Grid();
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            editor.Menu.DirectoryPath = directory;
            editor.SelectColor(2);
            editor.SetRoadMode((int)H.HexMapEditor.OptionalToggle.Yes);
            MethodInfo moveSelection = typeof(H.HexMapEditor).GetMethod("MoveSelection",
                BindingFlags.Instance | BindingFlags.NonPublic);

            var unexpectedRoads = new List<string>();
            var menus = new (string, Action)[]
            {
                ("New", editor.Menu.OpenNew),
                ("Save", () => editor.Menu.Open(true)),
                ("Load", () => editor.Menu.Open(false))
            };
            foreach (var (name, open) in menus)
            {
                editor.ResetSelection();
                moveSelection.Invoke(editor, new object[] { 1, 1 });
                int selected = editor.SelectedCell;
                Assert.That(selected, Is.GreaterThan(0));
                editor.PaintSelected();
                open();
                Assert.That(editor.Menu.IsOpen, Is.True, name);
                editor.Menu.Close();
                Assert.That(editor.SelectedCell, Is.EqualTo(selected), name);

                editor.SelectColor((editor.SelectedColor + 1) % H.HexGrid.Palette.Count);
                moveSelection.Invoke(editor, new object[] { 1, 0 });
                editor.PaintSelected();
                Assert.That(grid.Cells[selected + 1].TerrainTypeIndex, Is.EqualTo(editor.SelectedColor), name);
                if (grid.Cells[selected].HasRoadThroughEdge(H.HexDirection.E)) unexpectedRoads.Add(name);
                grid.Cells[selected].RemoveRoads();
            }
            Assert.That(unexpectedRoads, Is.Empty, "Roads drawn from the cell painted before opening the menu");
        }

        [Test]
        public void HM13_メニュー中は編集とカメラを止め盤を縮めると位置を範囲内へ戻す()
        {
            H.HexGrid grid = Grid();
            var rig = new GameObject("Camera rig").AddComponent<H.HexMapCamera>();
            rig.transform.SetParent(owner.transform, false);
            rig.Initialize(grid);
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            editor.SetElevation(4);
            editor.Menu.OpenNew();
            Assert.That(editor.Menu.IsOpen, Is.True);
            Assert.That(rig.Locked, Is.True);
            editor.EditCell(grid.Cells[0]);
            Assert.That(grid.Cells[0].Elevation, Is.Zero);
            rig.transform.localPosition = new Vector3(1000, 0, 1000);
            editor.Menu.CreateMap(10, 10);
            Assert.That(editor.Menu.IsOpen, Is.False);
            Assert.That(rig.Locked, Is.False);
            Assert.That(rig.transform.localPosition.x, Is.EqualTo(19 * H.HexMetrics.InnerRadius).Within(0.001));
            Assert.That(rig.transform.localPosition.z, Is.EqualTo(135).Within(0.001));
            editor.EditCell(grid.Cells[0]);
            Assert.That(grid.Cells[0].Elevation, Is.EqualTo(4));
        }
    }
}
