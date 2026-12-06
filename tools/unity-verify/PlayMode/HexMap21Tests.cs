using System;
using System.Collections;
using System.IO;
using System.Linq;
using NUnit.Framework;
using TMPro;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using UnityEngine.UI;
using H = CSharpLearn.HexMap.Exploration;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap21Tests : InputTestFixture
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid grid;
        string directory, file;

        [SetUp]
        public override void Setup()
        {
            base.Setup();
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 21 test");
            grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(2, 2, noiseTexture: noise);
            directory = Path.Combine(Path.GetTempPath(), "hex-map-21-test-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(directory);
            file = Path.Combine(directory, "exploration.map");
        }

        [TearDown]
        public override void TearDown()
        {
            try
            {
                if (owner != null) Object.DestroyImmediate(owner);
                if (noise != null) Object.DestroyImmediate(noise);
                H.HexMetrics.NoiseSource = null;
                if (directory != null) Directory.Delete(directory, true);
            }
            finally { base.TearDown(); }
        }

        H.HexCell Cell(int column, int row = 4) => grid.Cells[column + row * grid.Width];

        [Test]
        public void HM21_二体の視界が両方消えても一度見た記録が残る()
        {
            H.HexCell overlap = Cell(4), unknown = Cell(9, 9);
            Assert.That(overlap.IsExplored, Is.False);
            H.HexUnit first = grid.CreateUnit(Cell(3));
            H.HexUnit second = grid.CreateUnit(Cell(6));
            Assert.That(overlap.VisibilityCount, Is.EqualTo(2));
            Assert.That(overlap.IsExplored, Is.True);
            first.Die();
            Assert.That(overlap.VisibilityCount, Is.EqualTo(1));
            second.Die();
            Assert.That(overlap.VisibilityCount, Is.Zero);
            Assert.That(overlap.IsVisible, Is.False);
            Assert.That(overlap.IsExplored, Is.True);
            Assert.That(unknown.IsExplored, Is.False);
        }

        [Test]
        public void HM21_セル13の赤緑アルファに視界と探索と模様を別々に書く()
        {
            H.HexCell cell = grid.Cells[13];
            int[] rebuilds = grid.Chunks.Select(chunk => chunk.RebuildCount).ToArray();
            cell.TerrainTypeIndex = 4;
            cell.IncreaseVisibility();
            grid.Flush();
            Color32 visible = grid.ShaderData.Texture.GetPixels32()[13];
            Assert.That(new[] { visible.r, visible.g, visible.a }, Is.EqualTo(new byte[] { 255, 255, 4 }));
            cell.DecreaseVisibility();
            grid.Flush();
            Color32 remembered = grid.ShaderData.Texture.GetPixels32()[13];
            Assert.That(new[] { remembered.r, remembered.g, remembered.a }, Is.EqualTo(new byte[] { 0, 255, 4 }));
            Assert.That(grid.Chunks.Select(chunk => chunk.RebuildCount), Is.EqualTo(rebuilds));
            Assert.That(grid.ShaderData.GetTexelCenter(13), Is.EqualTo(new Vector2(0.35f, 0.15f)));
        }

        [Test]
        public void HM21_未探索の行き先を拒み一度見た道筋だけを通れる()
        {
            H.HexCell start = Cell(1), goal = Cell(8);
            H.HexUnit unit = grid.CreateUnit(start);
            Assert.That(goal.IsExplored, Is.False);
            Assert.That(unit.IsValidDestination(goal), Is.False);
            grid.Search.FindPath(start, goal, unit);
            Assert.That(grid.Search.GoalReached, Is.False);
            Assert.That(grid.Search.GetPath(), Is.Empty);
            for (int column = 5; column <= 8; column++)
            {
                Cell(column).IncreaseVisibility();
                Cell(column).DecreaseVisibility();
            }
            Assert.That(goal.IsVisible, Is.False);
            Assert.That(unit.IsValidDestination(goal), Is.True);
            grid.Search.FindPath(start, goal, unit);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(grid.Search.GetPath().Select(cell => cell.Index),
                Is.EqualTo(Enumerable.Range(1, 8).Select(column => column + 40)));
            Assert.That(goal.Distance, Is.EqualTo(39));
        }

        [Test]
        public void HM21_形式3は探索記録を一バイトずつ保存し視界の人数はユニットから戻す()
        {
            H.HexCell remembered = Cell(9, 9);
            remembered.TerrainTypeIndex = 4;
            remembered.IncreaseVisibility();
            remembered.DecreaseVisibility();
            grid.CreateUnit(Cell(2), 37.5f);
            H.HexMapFile.Save(grid, file);
            using (var reader = new BinaryReader(File.OpenRead(file)))
            {
                Assert.That(reader.ReadInt32(), Is.EqualTo(3));
                Assert.That(reader.BaseStream.Length, Is.EqualTo(16 + 100 * 12 + 12));
                reader.BaseStream.Position = 12 + 99 * 12 + 11;
                Assert.That(reader.ReadByte(), Is.EqualTo(1));
            }
            grid.CreateMap(5, 5);
            H.HexMapFile.Load(grid, file);
            Assert.That(grid.Units.Count, Is.EqualTo(1));
            Assert.That(Cell(2).Unit.Orientation, Is.EqualTo(37.5f));
            Assert.That(Cell(2).VisibilityCount, Is.EqualTo(1));
            Assert.That(Cell(9, 9).IsExplored, Is.True);
            Assert.That(Cell(9, 9).IsVisible, Is.False);
            Assert.That(Cell(9, 9).TerrainTypeIndex, Is.EqualTo(4));
            Assert.That(grid.ShaderData.GetData(99).g, Is.EqualTo(255));
        }

        [Test]
        public void HM21_旧形式0から2は十一バイトのセルを読み探索記録を作り直す()
        {
            foreach (int version in new[] { 0, 1, 2 })
            {
                int width = version == 0 ? 20 : 10, height = version == 0 ? 15 : 10;
                using (var writer = new BinaryWriter(File.Create(file)))
                {
                    writer.Write(version);
                    if (version >= 1) { writer.Write(width); writer.Write(height); }
                    byte[] cells = new byte[width * height * 11];
                    cells[22 * 11] = 3;
                    writer.Write(cells);
                    if (version == 2)
                    {
                        writer.Write(1);
                        writer.Write(2); writer.Write(4); writer.Write(90f);
                    }
                }
                H.HexMapFile.Load(grid, file);
                Assert.That(grid.Cells.Length, Is.EqualTo(width * height));
                Assert.That(grid.Cells[22].TerrainTypeIndex, Is.EqualTo(3));
                Assert.That(grid.Units.Count, Is.EqualTo(version == 2 ? 1 : 0));
                Assert.That(grid.Cells[^1].IsExplored, Is.False);
                if (version == 2)
                {
                    Assert.That(Cell(4).Unit, Is.Not.Null);
                    Assert.That(Cell(4).VisibilityCount, Is.EqualTo(1));
                    Assert.That(grid.Cells.Count(cell => cell.IsExplored), Is.EqualTo(37));
                }
                else Assert.That(grid.Cells.Any(cell => cell.IsExplored), Is.False);
            }
        }

        [UnityTest]
        public IEnumerator HM21_盤からClearと編集ボタンへマウスを動かして押すと選択と表示が切り替わる()
        {
            Mouse mouse = InputSystem.AddDevice<Mouse>();
            var cameraObject = new GameObject("Exploration UI camera", typeof(Camera));
            cameraObject.transform.SetParent(owner.transform, false);
            Camera camera = cameraObject.GetComponent<Camera>();
            camera.transform.position = Cell(4).Position + Vector3.up * 160f;
            camera.transform.rotation = Quaternion.Euler(90, 0, 0);
            camera.orthographic = true;
            camera.orthographicSize = 100;
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.InputCamera = camera;
            editor.BuildControls();
            editor.SetEditMode(false);
            H.HexUnit unit = grid.CreateUnit(Cell(4));
            int explored = grid.Cells.Count(cell => cell.IsExplored);
            Toggle edit = owner.GetComponentsInChildren<Toggle>().Single(toggle => toggle.name == "Edit");
            Button clear = owner.GetComponentsInChildren<Button>().Single(button => button.name == "Clear");
            editor.GameUI.SelectUnit(unit.Location);
            editor.GameUI.PreviewPath(Cell(6));
            Assert.That(grid.Search.GoalReached, Is.True);
            Set(mouse.position, (Vector2)camera.WorldToScreenPoint(Cell(4).Position));
            yield return null;
            Canvas.ForceUpdateCanvases();
            Vector2 target = RectTransformUtility.WorldToScreenPoint(null, clear.GetComponent<RectTransform>().position);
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
            Assert.That(editor.GameUI.SelectedUnit, Is.Null);
            Assert.That(grid.Search.StartCell, Is.Null);
            Assert.That(grid.Search.GetPath(), Is.Empty);
            Assert.That(grid.Units, Is.EqualTo(new[] { unit }));
            Assert.That(owner.GetComponentsInChildren<TextMeshProUGUI>().Single(text => text.name == "Selection").text,
                Does.Contain("Selected none"));
            target = RectTransformUtility.WorldToScreenPoint(null, edit.GetComponent<RectTransform>().position);
            start = mouse.position.ReadValue();
            for (int i = 1; i <= 8; i++)
            {
                Set(mouse.position, Vector2.Lerp(start, target, i / 8f));
                yield return null;
            }
            Press(mouse.leftButton);
            yield return null;
            Release(mouse.leftButton);
            yield return null;
            Assert.That(editor.EditMode && grid.EditMode && edit.isOn, Is.True);
            Assert.That(grid.Cells.Count(cell => cell.IsExplored), Is.EqualTo(explored));
            Assert.That(grid.Chunks[0].Terrain.GetComponent<Renderer>().sharedMaterial.GetFloat("_HexMapEditMode"), Is.EqualTo(1));
            Assert.That(owner.GetComponentsInChildren<TextMeshProUGUI>().Single(text => text.name == "Selection").text,
                Does.Contain("Terrain texture"));
        }
    }
}
