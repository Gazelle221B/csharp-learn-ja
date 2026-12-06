using System.Collections.Generic;
using UnityEngine;
using A = CSharpLearn.HexMap.CreatingAHexagonalGrid;
using B = CSharpLearn.HexMap.BlendingCellColors;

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
                foreach (var cell in grid.Cells) cell.Color = new Color(0.35f, 0.4f, 0.45f);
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
                foreach (int index in new[] { 1, 5, 6, 10 }) grid.Cells[index].Color = Color.magenta;
                grid.Refresh();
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
