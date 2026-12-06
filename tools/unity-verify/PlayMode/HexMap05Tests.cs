using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using H = CSharpLearn.HexMap.LargerMaps;

namespace UnityVerify
{
    public sealed class HexMap05Tests
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid Grid(int chunksX = 2, int chunksZ = 2)
        {
            owner = new GameObject("Hex Map 05 test");
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.wrapMode = TextureWrapMode.Repeat;
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 1));
            noise.Apply();
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(chunksX, chunksZ, null, noise);
            return grid;
        }
        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }
        [Test]
        public void HM05_十掛ける十の盤を四区画に分け六列七行は区画三の十一番に入る()
        {
            H.HexGrid grid = Grid();
            Assert.That(grid.Width, Is.EqualTo(10));
            Assert.That(grid.Height, Is.EqualTo(10));
            Assert.That(grid.Cells.Length, Is.EqualTo(100));
            Assert.That(grid.Chunks.Length, Is.EqualTo(4));
            Assert.That(grid.Chunks.Select(chunk => chunk.Cells.Length), Is.All.EqualTo(25));
            Assert.That(grid.Chunks[3].Cells[11], Is.SameAs(grid.Cells[76]));
            Assert.That(grid.Cells[76].Chunk, Is.SameAs(grid.Chunks[3]));
            // 面1800枚 + セル間261辺の橋1566枚 + 三セルの角162枚。
            Assert.That(grid.Chunks.Sum(chunk => chunk.Mesh.triangles.Length), Is.EqualTo(10584));
            Assert.That(grid.Chunks.Sum(chunk => chunk.Mesh.vertexCount), Is.EqualTo(9018));
        }
        [UnityTest]
        public IEnumerator HM05_境界の複数回編集を一フレームにまとめ隣区画も一度だけ作り直す()
        {
            H.HexGrid grid = Grid();
            int[] before = grid.Chunks.Select(chunk => chunk.RebuildCount).ToArray();
            H.HexCell boundary = grid.Cells[24];
            boundary.Color = Color.red;
            boundary.Color = Color.blue;
            boundary.Elevation = 1;
            Assert.That(grid.Chunks[0].RebuildCount, Is.EqualTo(before[0]));
            Assert.That(grid.Chunks[0].enabled, Is.True);
            Assert.That(grid.Chunks[1].enabled, Is.True);
            Assert.That(grid.Chunks[2].enabled, Is.False);
            yield return null;
            Assert.That(grid.Chunks.Select(chunk => chunk.RebuildCount).ToArray(),
                Is.EqualTo(new[] { before[0] + 1, before[1] + 1, before[2], before[3] }));
            boundary.Color = Color.blue;
            boundary.Elevation = 1;
            Assert.That(grid.Chunks[0].enabled, Is.False);
            Assert.That(grid.Chunks[1].enabled, Is.False);
            Assert.That(grid.Chunks[0].Mesh.colors.Any(color => color.b > 0 && color.r < 1), Is.True);
        }
        [Test]
        public void HM05_半径二のブラシは十九セルだけを塗り色と高さを別々に選べる()
        {
            H.HexGrid grid = Grid();
            H.HexMapEditor editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            var swatch = owner.transform.Find("Palette/Color 2").GetComponent<UnityEngine.UI.Image>();
            Assert.That(swatch.color, Is.EqualTo(H.HexMapEditor.Palette[1]));
            editor.SetBrushSize(2);
            editor.SelectColor(1);
            editor.ApplyElevation = false;
            editor.EditCells(grid.Cells[44]);
            Assert.That(grid.Cells.Count(cell => cell.Color == swatch.color), Is.EqualTo(19));
            Assert.That(grid.Cells.All(cell => cell.Elevation == 0), Is.True);
            editor.ApplyColor = false;
            editor.ApplyElevation = true;
            editor.SetElevation(3);
            editor.EditCells(grid.Cells[44]);
            Assert.That(grid.Cells.Count(cell => cell.Elevation == 3), Is.EqualTo(19));
            Assert.That(grid.Cells.Count(cell => cell.Color == swatch.color), Is.EqualTo(19));
            Assert.That(grid.Cells[44].Position.y, Is.EqualTo(9));
            Assert.DoesNotThrow(() => editor.EditCells(grid.Cells[0]));
            Assert.That(grid.GetCell(new H.HexCoordinates(-1, 0)), Is.Null);
            Assert.That(grid.GetCell(new H.HexCoordinates(0, -1)), Is.Null);
        }
        [Test]
        public void HM05_カメラの拡大率と回転後の移動と端の制限が具体的な値に合う()
        {
            H.HexGrid grid = Grid();
            var rigObject = new GameObject("Test camera rig");
            rigObject.transform.SetParent(owner.transform, false);
            H.HexMapCamera rig = rigObject.AddComponent<H.HexMapCamera>();
            rig.Initialize(grid);
            rig.enabled = false;
            rig.AdjustZoom(-10);
            Assert.That(rig.Zoom, Is.Zero);
            Assert.That(rig.Stick.localPosition.z, Is.EqualTo(-250));
            Assert.That(rig.Swivel.localEulerAngles.x, Is.EqualTo(90).Within(0.001f));
            rig.AdjustZoom(10);
            Assert.That(rig.Stick.localPosition.z, Is.EqualTo(-45));
            Assert.That(rig.Swivel.localEulerAngles.x, Is.EqualTo(45).Within(0.001f));
            rig.transform.localPosition = new Vector3(50, 0, 50);
            rig.AdjustRotation(1, 0.5f);
            rig.AdjustPosition(0, 1, 0.1f);
            Assert.That(rig.transform.localPosition.x, Is.EqualTo(60).Within(0.001f));
            Assert.That(rig.transform.localPosition.z, Is.EqualTo(50).Within(0.001f));
            Vector3 clamped = rig.ClampPosition(new Vector3(10000, 0, -100));
            Assert.That(clamped.x, Is.EqualTo(19 * H.HexMetrics.InnerRadius));
            Assert.That(clamped.z, Is.Zero);
            rig.AdjustRotation(-1, 1f);
            Assert.That(rig.RotationAngle, Is.EqualTo(270));
        }
        [Test]
        public void HM05_区画を越えたセルも座標変換と当たり判定で選べる()
        {
            H.HexGrid grid = Grid();
            owner.transform.position = new Vector3(17, 2, -9);
            H.HexCell cell = grid.Cells[76];
            Vector3 world = owner.transform.TransformPoint(cell.Position);
            Physics.SyncTransforms();
            MeshCollider collider = cell.Chunk.GetComponent<MeshCollider>();
            Assert.That(collider.Raycast(new Ray(world + Vector3.up * 100, Vector3.down), out RaycastHit hit, 200), Is.True);
            Assert.That(grid.GetCell(hit.point), Is.SameAs(cell));
            Assert.That(cell.Coordinates.X, Is.EqualTo(3));
            Assert.That(cell.Coordinates.Y, Is.EqualTo(-10));
            Assert.That(cell.Coordinates.Z, Is.EqualTo(7));
        }
        [Test]
        public void HM05_ラベルは初期状態で隠れ表示を切り替えても色を変えない()
        {
            H.HexGrid grid = H.HexMapScene.Build(1, 1, true, false);
            owner = grid.gameObject;
            var labels = grid.GetComponentsInChildren<TMPro.TextMeshPro>(true);
            Assert.That(labels.Length, Is.EqualTo(25));
            Assert.That(labels.All(label => !label.gameObject.activeSelf), Is.True);
            H.HexMapScene.SetLabelsVisible(grid, true);
            Assert.That(labels.All(label => label.gameObject.activeSelf), Is.True);
            H.HexMapScene.SetLabelsVisible(grid, false);
            Assert.That(labels.All(label => !label.gameObject.activeSelf), Is.True);
            Assert.That(grid.Cells.All(cell => cell.Color == Color.white), Is.True);
        }
    }
}
