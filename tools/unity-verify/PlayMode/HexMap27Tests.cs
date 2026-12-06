using System;
using System.Collections;
using System.IO;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using UnityEngine.UI;
using H = CSharpLearn.HexMap.Wrapping;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap27Tests : InputTestFixture
    {
        GameObject owner;
        H.HexGrid grid;
        string directory, file;

        [SetUp]
        public override void Setup()
        {
            base.Setup();
            grid = H.HexMapScene.Build(4, 3, false, false);
            owner = grid.gameObject;
            grid.CreateMap(20, 15, true);
            foreach (var cell in grid.Cells) { cell.Elevation = 2; cell.TerrainTypeIndex = 1; }
            directory = Path.Combine(Path.GetTempPath(), "hex-map-27-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(directory);
            file = Path.Combine(directory, "wrapping.map");
        }

        [TearDown]
        public override void TearDown()
        {
            try
            {
                Object.DestroyImmediate(owner);
                H.HexMetrics.NoiseSource = null;
                Directory.Delete(directory, true);
            }
            finally { base.TearDown(); }
        }

        H.HexCell Cell(int column, int row = 7) => grid.Cells[column + row * grid.Width];

        [Test]
        public void HM27_東西と斜めの隣とクリック位置を一周分戻しカメラも端を越える()
        {
            Assert.That(Cell(19).GetNeighbor(H.HexDirection.E), Is.SameAs(Cell(0)));
            Assert.That(Cell(0).GetNeighbor(H.HexDirection.W), Is.SameAs(Cell(19)));
            Assert.That(Cell(0, 8).GetNeighbor(H.HexDirection.SW), Is.SameAs(Cell(19, 7)));
            Assert.That(Cell(19, 7).GetNeighbor(H.HexDirection.SE), Is.SameAs(Cell(0, 6)));
            Assert.That(Cell(0).Explorable, Is.True);
            Assert.That(Cell(0, 0).Explorable, Is.False);
            Assert.That(Cell(19).Coordinates.DistanceTo(Cell(0).Coordinates, grid.Width), Is.EqualTo(1));
            Assert.That(grid.GetCell(Cell(0).Position + Vector3.right * grid.WrapWidth), Is.SameAs(Cell(0)));
            Assert.That(grid.GetCell(Cell(19).Position - Vector3.right * grid.WrapWidth), Is.SameAs(Cell(19)));
            grid.CenterMap(0);
            grid.Refresh();
            Physics.SyncTransforms();
            Vector3 displayed = grid.GetDisplayedPosition(Cell(19));
            Assert.That(grid.GetCell(new Ray(displayed + Vector3.up * 500, Vector3.down)), Is.SameAs(Cell(19)));
            var rig = owner.GetComponentInChildren<H.HexMapCamera>();
            rig.transform.localPosition = new Vector3(grid.WrapWidth + 5, 0, 100);
            rig.ValidatePosition();
            Assert.That(rig.transform.localPosition.x, Is.EqualTo(5).Within(0.0001f));
            rig.Camera.aspect = 16f / 9f;
            rig.AdjustZoom(-1f);
            foreach (float x in new[] { -5f, 5f, 42f, 44f, grid.WrapWidth + 5f })
            {
                rig.transform.localPosition = new Vector3(x, 0f, 105f);
                rig.ValidatePosition();
                Physics.SyncTransforms();
                foreach (float u in new[] { 0.02f, 0.98f })
                {
                    Ray ray = rig.Camera.ViewportPointToRay(new Vector3(u, 0.5f, 0f));
                    Assert.That(grid.GetCell(ray), Is.Not.Null, $"ground at x={x}, screen u={u}");
                }
            }

            grid.CreateMap(20, 15, false);
            Assert.That(Cell(19).GetNeighbor(H.HexDirection.E), Is.Null);
            Assert.That(Cell(0).Explorable, Is.False);
            Assert.That(grid.GetCell(Cell(0).Position - Vector3.right * 20), Is.Null);
        }

        [Test]
        public void HM27_継ぎ目の川と道と水と壁を短い辺で組みノイズも同じ高さにする()
        {
            Cell(19, 5).SetOutgoingRiver(H.HexDirection.E);
            Cell(19, 7).AddRoad(H.HexDirection.E);
            Cell(19, 9).WaterLevel = Cell(0, 9).WaterLevel = 3;
            Cell(19, 7).Walled = true;
            Cell(19, 6).UrbanLevel = Cell(0, 6).PlantLevel = 3;
            grid.Refresh();
            Assert.That(Cell(0, 5).HasIncomingRiver, Is.True);
            Assert.That(Cell(0, 7).HasRoadThroughEdge(H.HexDirection.W), Is.True);
            Assert.That(grid.Chunks.Sum(chunk => chunk.Rivers.Mesh.vertexCount), Is.GreaterThan(0));
            Assert.That(grid.Chunks.Sum(chunk => chunk.Roads.Mesh.vertexCount), Is.GreaterThan(0));
            Assert.That(grid.Chunks.Sum(chunk => chunk.Water.Mesh.vertexCount), Is.GreaterThan(0));
            foreach (var chunk in grid.Chunks)
            {
                // A wrong seam bridge spans almost the whole map and fails this bound.
                foreach (var mesh in chunk.GetComponentsInChildren<MeshFilter>().Select(filter => filter.sharedMesh))
                {
                    if (mesh == null || mesh.vertexCount == 0) continue;
                    Assert.That(mesh.bounds.size.x, Is.LessThan(140));
                    Assert.That(mesh.vertices.All(v => float.IsFinite(v.x) && float.IsFinite(v.y) && float.IsFinite(v.z)), Is.True);
                }
            }
            Vector3 point = new Vector3(0, 0, 100);
            Assert.That(Vector4.Distance(H.HexMetrics.SampleNoise(point),
                H.HexMetrics.SampleNoise(point + Vector3.right * grid.WrapWidth)), Is.LessThan(0.00001f));
            var generator = owner.GetComponent<H.HexMapGenerator>();
            generator.StartingMoisture = 1;
            generator.EvaporationFactor = 0.5f;
            generator.PrecipitationFactor = 0;
            generator.WindDirection = H.HexDirection.W;
            generator.CreateClimate(1);
            Assert.That(generator.Climate[Cell(0).Index].Clouds, Is.EqualTo(0.5f).Within(0.000001f));
            Assert.That(generator.Climate[Cell(19).Index].Clouds,
                Is.EqualTo(generator.Climate[Cell(10).Index].Clouds).Within(0.000001f));
            Assert.That(generator.Climate[Cell(0).Index].Moisture, Is.EqualTo(0.5f).Within(0.000001f));
        }

        [Test]
        public void HM27_道の費用3で十九列から零列を通り駒と視界が短い距離で移る()
        {
            var path = new[] { Cell(18), Cell(19), Cell(0), Cell(1) };
            for (int i = 0; i < path.Length - 1; i++) path[i].AddRoad(H.HexDirection.E);
            grid.ShaderData.ImmediateMode = true;
            grid.CenterMap(0);
            var unit = grid.CreateUnit(path[0], 90);
            Assert.That(Cell(0).IsVisible, Is.True);
            grid.Search.FindPath(path[0], path[^1], unit);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(grid.Search.GetPath(), Is.EqualTo(path));
            Assert.That(path[^1].Distance, Is.EqualTo(3));
            unit.TravelPaused = true;
            unit.Travel(grid.Search.GetPath());
            unit.AdvanceTravel(unit.RotationDuration + 0.375f);
            Assert.That(unit.IsTraveling, Is.True);
            Assert.That(Mathf.Abs(unit.transform.position.x - grid.GetDisplayedPosition(path[0]).x), Is.LessThan(45));
            unit.AdvanceTravel(10);
            Assert.That(unit.Location, Is.SameAs(Cell(1)));
            Assert.That(unit.IsTraveling, Is.False);
            Assert.That(Vector3.Distance(unit.transform.position, grid.GetDisplayedPosition(Cell(1))), Is.LessThan(0.001f));
            Assert.That(Cell(19).VisibilityCount, Is.EqualTo(1));
            Assert.That(Cell(5).IsVisible, Is.False);
            Assert.That(Cell(18).IsExplored, Is.True);
            grid.ShaderData.Flush();
            Assert.That(grid.ShaderData.GetData(Cell(19).Index).r, Is.EqualTo(255));
        }

        [Test]
        public void HM27_形式5に接続の有無を保存し旧形式0から4を端のある地図で読む()
        {
            Cell(19).AddRoad(H.HexDirection.E);
            grid.CreateUnit(Cell(0), 37.5f);
            H.HexMapFile.Save(grid, file);
            using (var reader = new BinaryReader(File.OpenRead(file)))
            {
                Assert.That(reader.ReadInt32(), Is.EqualTo(5));
                reader.ReadInt32(); reader.ReadInt32();
                Assert.That(reader.ReadBoolean(), Is.True);
                Assert.That(reader.BaseStream.Length, Is.EqualTo(H.HexMapFile.GetFileSize(grid)));
            }
            grid.CreateMap(10, 10, false);
            H.HexMapFile.Load(grid, file);
            Assert.That(grid.Wrapping, Is.True);
            Assert.That(Cell(19).HasRoadThroughEdge(H.HexDirection.E), Is.True);
            Assert.That(Cell(0).Unit.Orientation, Is.EqualTo(37.5f));
            foreach (int version in new[] { 0, 1, 2, 3, 4 })
            {
                int width = version == 0 ? 20 : 10, height = version == 0 ? 15 : 10;
                using (var writer = new BinaryWriter(File.Create(file)))
                {
                    writer.Write(version);
                    if (version >= 1) { writer.Write(width); writer.Write(height); }
                    for (int i = 0; i < width * height; i++)
                    {
                        writer.Write((byte)1);
                        writer.Write((byte)(version >= 4 ? 129 : 2));
                        writer.Write(new byte[9]);
                        if (version >= 3) writer.Write((byte)1);
                    }
                    if (version >= 2) writer.Write(0);
                }
                H.HexMapFile.Load(grid, file);
                Assert.That(grid.Wrapping, Is.False, "legacy version " + version);
                Assert.That(grid.Width, Is.EqualTo(width));
                Assert.That(Cell(2, 2).Elevation, Is.EqualTo(2));
                Assert.That(Cell(2, 2).IsExplored, Is.EqualTo(version >= 3));
                Assert.That(Cell(width - 1).GetNeighbor(H.HexDirection.E), Is.Null);
            }
        }

        [UnityTest]
        public IEnumerator HM27_盤から新しい地図へマウスで移り接続を選んで同じシードを再現する()
        {
            var mouse = InputSystem.AddDevice<Mouse>();
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.InputCamera = owner.GetComponentInChildren<Camera>();
            editor.BuildControls();
            var generator = owner.GetComponent<H.HexMapGenerator>();
            generator.UseFixedSeed = true;
            generator.Seed = 12345;
            yield return Click("New", mouse);
            if (!editor.Menu.WrapMaps) yield return Click("Wrapping: Off", mouse);
            yield return Click("Medium 40 x 30", mouse);
            Assert.That(grid.Wrapping, Is.True);
            Assert.That(grid.Cells.Length, Is.EqualTo(1200));
            var first = grid.Cells.Select(cell => (cell.Elevation, cell.WaterLevel, cell.TerrainTypeIndex,
                cell.PlantLevel, cell.IncomingRiver, cell.HasIncomingRiver, cell.OutgoingRiver, cell.HasOutgoingRiver)).ToArray();
            generator.GenerateMap(40, 30, true);
            Assert.That(grid.Cells.Select(cell => (cell.Elevation, cell.WaterLevel, cell.TerrainTypeIndex,
                cell.PlantLevel, cell.IncomingRiver, cell.HasIncomingRiver, cell.OutgoingRiver, cell.HasOutgoingRiver)), Is.EqualTo(first));
            Assert.That(grid.Cells.Where(cell => !cell.IsUnderwater).All(cell => cell.TerrainTypeIndex != 2), Is.True);
            yield return Click("New", mouse);
            yield return Click("Generate: On", mouse);
            yield return Click("Small 20 x 15", mouse);
            var keyboard = InputSystem.AddDevice<Keyboard>();
            var rig = owner.GetComponentInChildren<H.HexMapCamera>();
            rig.Locked = true;
            grid.CenterMap(0);
            Camera camera = editor.InputCamera;
            camera.orthographic = true;
            camera.orthographicSize = 85;
            camera.transform.SetPositionAndRotation(new Vector3(0, 250, Cell(0).Position.z), Quaternion.Euler(90, 0, 0));
            grid.Refresh();
            Physics.SyncTransforms();
            yield return null;
            yield return ClickAt(camera.WorldToScreenPoint(grid.GetDisplayedPosition(Cell(19))), mouse);
            Assert.That(editor.SelectedCell, Is.EqualTo(159));
            Press(keyboard.uKey);
            yield return null;
            Release(keyboard.uKey);
            yield return null;
            Assert.That(Cell(19).Unit, Is.Not.Null);
            Press(keyboard.tabKey);
            yield return null;
            Release(keyboard.tabKey);
            yield return null;
            yield return ClickAt(camera.WorldToScreenPoint(grid.GetDisplayedPosition(Cell(19))), mouse);
            Set(mouse.position, (Vector2)camera.WorldToScreenPoint(grid.GetDisplayedPosition(Cell(0))));
            yield return null;
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(grid.Search.GetPath().Select(cell => cell.Index), Is.EqualTo(new[] { 159, 140 }));
            Assert.That(Cell(0).Distance, Is.EqualTo(5));
            var unit = Cell(19).Unit;
            unit.TravelPaused = true;
            Press(mouse.rightButton);
            yield return null;
            Release(mouse.rightButton);
            yield return null;
            unit.AdvanceTravel(unit.RotationDuration + 1);
            Assert.That(unit.Location, Is.SameAs(Cell(0)));
            Assert.That(unit.IsTraveling, Is.False);
            Press(keyboard.tabKey);
            yield return null;
            Release(keyboard.tabKey);
            yield return null;
            yield return Click("New", mouse);
            if (editor.Menu.WrapMaps) yield return Click("Wrapping: On", mouse);
            yield return Click("Medium 40 x 30", mouse);
            Assert.That(grid.Wrapping, Is.False);
            Assert.That(editor.EditMode, Is.True);
        }

        IEnumerator Click(string name, Mouse mouse)
        {
            Canvas.ForceUpdateCanvases();
            var button = owner.GetComponentsInChildren<Button>().Single(value => value.name == name);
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
