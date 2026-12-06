using System.Collections.Generic;
using TMPro;
using UnityEngine;
using A = CSharpLearn.HexMap.CreatingAHexagonalGrid;
using B = CSharpLearn.HexMap.BlendingCellColors;
using C = CSharpLearn.HexMap.ElevationAndTerraces;
using D = CSharpLearn.HexMap.Irregularity;

namespace UnityVerify
{
    internal static class ScreenshotHexMap
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-creating-a-hexagonal-grid", "gameplay", () =>
            {
                var grid = A.HexMapScene.Build(6, 6, false, true);
                A.HexMapScene.SetDemoColors(grid);
            });
            yield return Shot("01-creating-a-hexagonal-grid", "coordinates", () =>
            {
                var grid = A.HexMapScene.Build(4, 3, true, false);
                Color[] colors = { new(0.48f, 0.55f, 0.64f), new(0.73f, 0.62f, 0.46f), Color.white };
                for (int row = 0; row < grid.Height; row++)
                {
                    for (int column = 0; column < grid.Width; column++)
                        grid.Cells[column + row * grid.Width].Color = colors[(column + (row % 2) * 2) % colors.Length];
                }
                grid.Refresh();
            });
            yield return Shot("01-creating-a-hexagonal-grid", "triangles", () =>
            {
                var grid = A.HexMapScene.Build(1, 1, false, false);
                A.HexMapScene.ShowMeshEdges(grid);
                Camera.main.orthographicSize = 14f;
            });
            yield return Shot("01-creating-a-hexagonal-grid", "editing", () =>
            {
                var grid = A.HexMapScene.Build(4, 3, true, true);
                var editor = grid.GetComponent<A.HexMapEditor>();
                editor.SelectColor(0);
                foreach (int index in new[] { 1, 5, 6, 10 })
                    grid.ColorCell(grid.transform.TransformPoint(grid.Cells[index].Position), A.HexMapEditor.Palette[editor.SelectedColor]);
            });
            yield return Shot("02-blending-cell-colors", "gameplay", () =>
            {
                var grid = B.HexMapScene.Build(6, 6, false, true);
                B.HexMapScene.SetDemoColors(grid);
            });
            yield return Shot("02-blending-cell-colors", "bridges", () =>
            {
                var grid = ColorSample();
                B.HexMapScene.ShowMeshEdges(grid);
            });
            yield return Shot("02-blending-cell-colors", "corners", () =>
            {
                var grid = B.HexMapScene.Build(2, 2, false, false);
                grid.Cells[0].Color = Color.red;
                grid.Cells[1].Color = Color.green;
                grid.Cells[2].Color = Color.blue;
                grid.Cells[3].Color = Color.blue;
                grid.Refresh();
                Camera.main.orthographicSize = 22f;
            });
            yield return Shot("02-blending-cell-colors", "solid-regions", () => ColorSample());
            yield return Shot("03-elevation-and-terraces", "gameplay", () => TerracedSample(5, 4,
                new[] { 0, 0, 1, 2, 2, 0, 1, 2, 3, 2, 0, 1, 2, 3, 2, 0, 0, 1, 1, 1 }, controls: true));
            yield return Shot("03-elevation-and-terraces", "heights", () =>
                TerracedSample(3, 2, new[] { 0, 1, 2, 0, 1, 2 }, labels: true));
            yield return Shot("03-elevation-and-terraces", "terraces", () =>
                TerracedSample(2, 1, new[] { 0, 1 }));
            yield return Shot("03-elevation-and-terraces", "cliff", () =>
                TerracedSample(2, 2, new[] { 0, 1, 3, 2 }));
            yield return Shot("04-irregularity", "gameplay", () => IrregularSample(5, 4,
                new[] { 0, 0, 1, 2, 2, 0, 1, 2, 3, 2, 0, 1, 2, 3, 2, 0, 0, 1, 1, 1 }, controls: true));
            yield return Shot("04-irregularity", "before", () =>
                IrregularSample(3, 2, new[] { 0, 1, 2, 0, 2, 3 }, regular: true));
            yield return Shot("04-irregularity", "after", () =>
                IrregularSample(3, 2, new[] { 0, 1, 2, 0, 2, 3 }));
            yield return Shot("04-irregularity", "junction", () =>
                IrregularSample(2, 2, new[] { 0, 1, 3, 2 }));
        }

        private static void TerracedSample(int width, int height, int[] elevations, bool controls = false, bool labels = false)
        {
            var grid = C.HexMapScene.Build(width, height, labels, controls);
            for (int index = 0; index < grid.Cells.Length; index++)
            {
                var cell = grid.Cells[index];
                cell.Color = C.HexMapEditor.Palette[SampleColor(index, width)];
                cell.Elevation = elevations[index];
                if (!labels) continue;
                var label = cell.GetComponentInChildren<TextMeshPro>();
                label.text = elevations[index].ToString();
                label.fontSize = 54;
                label.color = cell.Color == Color.blue ? Color.white : Color.black;
            }
            grid.Refresh();
            FrameTerrain(grid.gameObject, grid.Mesh.bounds, controls);
        }

        private static void IrregularSample(int width, int height, int[] elevations, bool regular = false, bool controls = false)
        {
            Texture2D neutral = null;
            if (regular)
            {
                neutral = new Texture2D(2, 2, TextureFormat.RGBAFloat, false, true);
                var middle = new Color(0.5f, 0.5f, 0.5f, 0.5f);
                neutral.SetPixels(new[] { middle, middle, middle, middle });
                neutral.Apply();
            }
            var grid = D.HexMapScene.Build(width, height, false, controls, null, neutral);
            for (int index = 0; index < grid.Cells.Length; index++)
            {
                var cell = grid.Cells[index];
                cell.Color = D.HexMapEditor.Palette[SampleColor(index, width)];
                cell.Elevation = elevations[index];
            }
            grid.Refresh();
            // Use the same frame for both images so differences come from the terrain.
            var frame = width == 3 ? new Bounds(new Vector3(22, 4, 8), new Vector3(66, 12, 37)) : grid.Mesh.bounds;
            FrameTerrain(grid.gameObject, frame, controls);
            if (neutral != null) Object.Destroy(neutral);
        }

        private static int SampleColor(int index, int width) => (index % width + 2 * (index / width)) % 4;

        private static void FrameTerrain(GameObject root, Bounds bounds, bool controls)
        {
            var camera = root.GetComponentInChildren<Camera>();
            var rotation = Quaternion.Euler(55, -15, 0);
            var inverse = Quaternion.Inverse(rotation);
            float halfWidth = 0, halfHeight = 0;
            for (int x = -1; x <= 1; x += 2)
            for (int y = -1; y <= 1; y += 2)
            for (int z = -1; z <= 1; z += 2)
            {
                Vector3 corner = inverse * Vector3.Scale(bounds.extents, new Vector3(x, y, z));
                halfWidth = Mathf.Max(halfWidth, Mathf.Abs(corner.x));
                halfHeight = Mathf.Max(halfHeight, Mathf.Abs(corner.y));
            }
            Vector3 target = bounds.center - rotation * Vector3.up * (controls ? halfHeight * 0.12f : 0f);
            camera.transform.SetPositionAndRotation(target - rotation * Vector3.forward * 150f, rotation);
            camera.orthographicSize = Mathf.Max(halfWidth / 1.2f, halfHeight) * (controls ? 1.18f : 1.08f);
            root.GetComponentInChildren<Light>().transform.rotation = Quaternion.Euler(46, -55, 0);
        }

        private static B.HexGrid ColorSample()
        {
            var grid = B.HexMapScene.Build(3, 2, false, false);
            for (int index = 0; index < grid.Cells.Length; index++)
                grid.Cells[index].Color = index % 3 == 0 ? Color.red : index % 3 == 1 ? Color.green : Color.blue;
            grid.Refresh();
            Camera.main.orthographicSize = 24f;
            return grid;
        }

        private static Screenshot Shot(string slug, string name, System.Action build) => new Screenshot(
            "hex-map/" + slug + "/" + name, "GameView", 1040, 840,
            () => new GameObject("Hex Map capture"), play: true, playFrames: 4,
            beforePlayFrame: frame =>
            {
                if (frame == 0) build();
            });
    }
}
