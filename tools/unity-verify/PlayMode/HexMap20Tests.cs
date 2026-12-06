using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using TMPro;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using UnityEngine.UI;
using H = CSharpLearn.HexMap.FogOfWar;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap20Tests : InputTestFixture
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
            owner = new GameObject("Hex Map 20 test");
            grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(2, 2, noiseTexture: noise);
        }
        [TearDown]
        public override void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
            base.TearDown();
        }
        H.HexCell Cell(int column, int row = 4) => grid.Cells[column + row * grid.Width];
        H.HexUnit Unit(int column)
        {
            H.HexUnit unit = grid.CreateUnit(Cell(column), 90);
            unit.TravelPaused = true;
            return unit;
        }
        void AssertOnlyVision(H.HexCell origin)
        {
            foreach (H.HexCell cell in grid.Cells)
                Assert.That(cell.VisibilityCount, Is.EqualTo(cell.Coordinates.DistanceTo(origin.Coordinates) <= 3 ? 1 : 0), cell.Coordinates.ToString());
        }

        [Test]
        public void HM20_半径3は37セルで移動費用と壁に妨げられず道筋を上書きしない()
        {
            H.HexUnit unit = Unit(4);
            grid.Search.FindPath(unit.Location, Cell(6));
            H.HexCell[] path = grid.Search.GetPath().ToArray();
            int[] costs = path.Select(cell => cell.Distance).ToArray();
            H.HexCell[] parents = path.Select(cell => cell.PathFrom).ToArray();
            Cell(5).Walled = true;
            Cell(5).WaterLevel = 2;
            List<H.HexCell> visible = grid.GetVisibleCells(unit.Location, 3);
            Assert.That(visible.Count, Is.EqualTo(37));
            Assert.That(visible.Distinct().Count(), Is.EqualTo(37));
            Assert.That(visible.Contains(Cell(7)), Is.True);
            Assert.That(visible.Contains(Cell(8)), Is.False);
            Assert.That(visible.Contains(Cell(5)), Is.True);
            H.ListPool<H.HexCell>.Add(visible);
            Assert.That(grid.Search.GetPath(), Is.EqualTo(path));
            Assert.That(path.Select(cell => cell.Distance), Is.EqualTo(costs));
            Assert.That(path.Select(cell => cell.PathFrom), Is.EqualTo(parents));
            Assert.That(grid.Cells.Count(cell => cell.IsVisible), Is.EqualTo(37));
        }

        [Test]
        public void HM20_二体の重なりは2から1から0になり片方を消しても見える()
        {
            H.HexUnit first = Unit(3), second = Unit(6);
            H.HexCell overlap = Cell(4);
            Assert.That(overlap.VisibilityCount, Is.EqualTo(2));
            first.Die();
            Assert.That(overlap.VisibilityCount, Is.EqualTo(1));
            Assert.That(overlap.IsVisible, Is.True);
            Assert.That(grid.ShaderData.GetData(overlap.Index).r, Is.EqualTo(255));
            second.Die();
            Assert.That(overlap.VisibilityCount, Is.Zero);
            Assert.That(overlap.IsVisible, Is.False);
            Assert.That(grid.ShaderData.GetData(overlap.Index).r, Is.Zero);
            Assert.That(grid.Cells.All(cell => cell.VisibilityCount == 0), Is.True);
            Assert.Throws<InvalidOperationException>(() => overlap.DecreaseVisibility());
        }

        [Test]
        public void HM20_セル13の画素中央は035と015で赤に視界とアルファに模様を入れ再構築しない()
        {
            H.HexCell cell = grid.Cells[13];
            int[] rebuilds = grid.Chunks.Select(chunk => chunk.RebuildCount).ToArray();
            Assert.That(grid.ShaderData.GetTexelCenter(13).x, Is.EqualTo(0.35f).Within(0.00001));
            Assert.That(grid.ShaderData.GetTexelCenter(13).y, Is.EqualTo(0.15f).Within(0.00001));
            cell.TerrainTypeIndex = 4;
            cell.IncreaseVisibility();
            grid.Flush();
            Color32 pixel = grid.ShaderData.Texture.GetPixels32()[13];
            Assert.That(pixel.r, Is.EqualTo(255));
            Assert.That(pixel.a, Is.EqualTo(4));
            Assert.That(grid.Chunks.Select(chunk => chunk.RebuildCount), Is.EqualTo(rebuilds));
            Assert.That(grid.ShaderData.Texture.filterMode, Is.EqualTo(FilterMode.Point));
            Assert.That(grid.ShaderData.Texture.wrapMode, Is.EqualTo(TextureWrapMode.Clamp));
            Assert.That(grid.ShaderData.Texture.mipmapCount, Is.EqualTo(1));
            Color offset = grid.ShaderData.GridCoordinates.GetPixel(96, 64);
            Assert.That(offset.r, Is.EqualTo(0.5f).Within(0.00001));
            Assert.That(offset.g, Is.EqualTo(0.5f).Within(0.00001));
            cell.DecreaseVisibility();
            grid.ShaderData.Flush();
            Assert.That(grid.ShaderData.Texture.GetPixels32()[13].r, Is.Zero);
            Assert.That(grid.ShaderData.Texture.GetPixels32()[13].a, Is.EqualTo(4));
        }

        [Test]
        public void HM20_移動中は曲線の次のセルから見て無効化すると予約先へ視界も揃う()
        {
            H.HexUnit unit = Unit(3);
            H.HexCell[] path = Enumerable.Range(3, 5).Select(column => Cell(column)).ToArray();
            unit.Travel(path);
            Assert.That(unit.Location, Is.SameAs(Cell(7)));
            Assert.That(unit.VisionLocation, Is.SameAs(Cell(3)));
            unit.AdvanceTravel(unit.RotationDuration + 0.125f);
            Assert.That(unit.VisionLocation, Is.SameAs(Cell(4)));
            AssertOnlyVision(Cell(4));
            unit.gameObject.SetActive(false);
            Assert.That(unit.IsTraveling, Is.False);
            Assert.That(unit.VisionLocation, Is.SameAs(Cell(7)));
            Assert.That(Vector3.Distance(unit.transform.localPosition, Cell(7).Position), Is.LessThan(0.001f));
            AssertOnlyVision(Cell(7));
            unit.gameObject.SetActive(true);
            AssertOnlyVision(Cell(7));
            unit.Travel(new[] { Cell(7), Cell(6), Cell(5) });
            unit.AdvanceTravel(unit.RotationDuration + 10f);
            AssertOnlyVision(Cell(5));
            unit.Die();
            Assert.That(grid.Cells.All(cell => cell.VisibilityCount == 0), Is.True);
        }

        [Test]
        public void HM20_道と川と水と岸と河口にもセル番号と配分が頂点数だけあり霧を受ける()
        {
            Cell(3).AddRoad(H.HexDirection.E);
            Cell(6).WaterLevel = 1;
            Cell(7).WaterLevel = 1;
            Cell(5).SetOutgoingRiver(H.HexDirection.E);
            Cell(2).UrbanLevel = 3;
            Cell(3).Walled = true;
            grid.Refresh();
            foreach (H.HexGridChunk chunk in grid.Chunks)
                foreach (H.HexMesh surface in new[] { chunk.Terrain, chunk.Roads, chunk.Rivers, chunk.Water, chunk.WaterShore, chunk.Estuaries })
                {
                    Mesh mesh = surface.Mesh;
                    var indices = new List<Vector3>();
                    mesh.GetUVs(2, indices);
                    Assert.That(indices.Count, Is.EqualTo(mesh.vertexCount), surface.name);
                    Assert.That(mesh.colors.Length, Is.EqualTo(mesh.vertexCount), surface.name);
                    foreach (Vector3 value in indices)
                        Assert.That(value.x >= 0 && value.x < 100 && value.y >= 0 && value.y < 100 && value.z >= 0 && value.z < 100, Is.True);
                    foreach (Color weights in mesh.colors)
                        Assert.That(weights.r + weights.g + weights.b, Is.EqualTo(1f).Within(0.00001));
                }
            Assert.That(grid.Chunks.Sum(chunk => chunk.Roads.Mesh.vertexCount), Is.GreaterThan(0));
            Assert.That(grid.Chunks.Sum(chunk => chunk.Rivers.Mesh.vertexCount), Is.GreaterThan(0));
            Assert.That(grid.Chunks.Sum(chunk => chunk.Water.Mesh.vertexCount), Is.GreaterThan(0));
            Assert.That(grid.Chunks.Sum(chunk => chunk.WaterShore.Mesh.vertexCount), Is.GreaterThan(0));
            Assert.That(grid.Chunks.Sum(chunk => chunk.Estuaries.Mesh.vertexCount), Is.GreaterThan(0));
            bool roadStart = false, roadEnd = false;
            foreach (H.HexGridChunk chunk in grid.Chunks)
            {
                var ids = new List<Vector3>();
                chunk.Roads.Mesh.GetUVs(2, ids);
                Color[] weights = chunk.Roads.Mesh.colors;
                for (int i = 0; i < ids.Count; i++)
                    if (ids[i] == new Vector3(43, 44, 43))
                    {
                        roadStart |= weights[i] == Color.red;
                        roadEnd |= weights[i] == Color.green;
                    }
            }
            Assert.That(roadStart && roadEnd, Is.True, "Road boundary must use both cells 43 and 44.");
            grid.SetEditMode(false);
            Assert.That(grid.Chunks[0].Terrain.GetComponent<Renderer>().sharedMaterial.GetFloat("_HexMapEditMode"), Is.Zero);
            Assert.That(grid.Chunks[0].Features.WallMesh.GetComponent<Renderer>().sharedMaterial.shader.name, Is.EqualTo("CSharpLearn/HexMap/FogOfWar/Feature"));
        }

        [UnityTest]
        public IEnumerator HM20_盤から下端の編集切替までマウスを運んで押すと表示と霧が揃う()
        {
            Mouse mouse = InputSystem.AddDevice<Mouse>();
            var cameraObject = new GameObject("UI test camera", typeof(Camera));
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
            Toggle edit = owner.GetComponentsInChildren<Toggle>().Single(toggle => toggle.name == "Edit");
            TextMeshProUGUI status = owner.GetComponentsInChildren<TextMeshProUGUI>().Single(text => text.name == "Selection");
            Set(mouse.position, (Vector2)camera.WorldToScreenPoint(Cell(4).Position));
            yield return null;
            Canvas.ForceUpdateCanvases();
            Vector2 target = RectTransformUtility.WorldToScreenPoint(null, edit.GetComponent<RectTransform>().position);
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
            Assert.That(editor.EditMode, Is.True);
            Assert.That(grid.EditMode, Is.True);
            Assert.That(edit.isOn, Is.True);
            Assert.That(status.text, Does.Contain("Terrain texture"));
            Assert.That(grid.Chunks[0].Terrain.GetComponent<Renderer>().sharedMaterial.GetFloat("_HexMapEditMode"), Is.EqualTo(1));
        }
    }
}
