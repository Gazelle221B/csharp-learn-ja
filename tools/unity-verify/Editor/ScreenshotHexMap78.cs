using System.Collections.Generic;
using UnityEngine;
using G = CSharpLearn.HexMap.Roads;
using H = CSharpLearn.HexMap.Water;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanRoadsAndWater()
        {
            foreach (string view in new[] { "gameplay", "overview", "detail", "comparison" })
            {
                string shot = view;
                yield return Shot("07-roads", shot, () => RoadsSample(shot));
            }
            foreach (string view in new[] { "gameplay", "overview", "detail", "comparison" })
            {
                string shot = view;
                yield return Shot("08-water", shot, () => WaterSample(shot));
            }
        }

        static void RoadsSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = G.HexMapScene.Build(2, 2, false, controls);
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.Color = G.HexMapEditor.Palette[1];
            }
            G.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            Vector3 center;
            Vector3 size;
            if (shot == "comparison")
            {
                // The same three-cell gesture produces a slope road above and stops at a cliff below.
                Cell(4, 6).Elevation = 3;
                Cell(4, 6).Color = G.HexMapEditor.Palette[0];
                Cell(4, 3).Elevation = 4;
                Cell(4, 3).Color = G.HexMapEditor.Palette[0];
                foreach (int row in new[] { 3, 6 })
                {
                    Cell(2, row).AddRoad(G.HexDirection.E);
                    Cell(3, row).AddRoad(G.HexDirection.E);
                }
                center = (Cell(3, 3).Position + Cell(3, 6).Position) * 0.5f;
                size = new Vector3(71, 18, 81);
            }
            else if (shot == "detail")
            {
                var river = Cell(4, 7);
                for (int step = 0; step < 5; step++)
                {
                    river.SetOutgoingRiver(G.HexDirection.SE);
                    river = river.GetNeighbor(G.HexDirection.SE);
                }
                // Each bank gets an independent road. No edge carries both a river and a road.
                foreach (int column in new[] { 2, 6 })
                {
                    var bank = Cell(column, 7);
                    for (int step = 0; step < 5; step++)
                    {
                        bank.AddRoad(G.HexDirection.SE);
                        bank = bank.GetNeighbor(G.HexDirection.SE);
                    }
                }
                Cell(3, 5).AddRoad(G.HexDirection.W);
                Cell(7, 5).AddRoad(G.HexDirection.E);
                center = Cell(5, 5).Position;
                size = new Vector3(125, 14, 106);
            }
            else
            {
                for (int row = 2; row < 8; row++)
                for (int column = 2; column < 8; column++)
                {
                    var cell = Cell(column, row);
                    cell.Elevation = column > 5 ? 3 : 2;
                    cell.Color = G.HexMapEditor.Palette[column > 5 ? 0 : 1];
                }
                for (int column = 2; column < 7; column++) Cell(column, 4).AddRoad(G.HexDirection.E);
                var branch = Cell(4, 4);
                for (int step = 0; step < 3; step++)
                {
                    branch.AddRoad(G.HexDirection.NE);
                    branch = branch.GetNeighbor(G.HexDirection.NE);
                }
                branch = Cell(4, 4);
                for (int step = 0; step < 2; step++)
                {
                    branch.AddRoad(G.HexDirection.SW);
                    branch = branch.GetNeighbor(G.HexDirection.SW);
                }
                Cell(6, 4).AddRoad(G.HexDirection.NW);
                center = Cell(4, 4).Position;
                size = new Vector3(129, 16, 113);
            }
            grid.Refresh();
            if (shot == "comparison")
            {
                foreach (int row in new[] { 3, 6 })
                for (int column = 2; column <= 4; column++)
                    OutlineRoadCell(grid, Cell(column, row));
            }
            if (controls)
            {
                var editor = grid.GetComponent<G.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
                editor.SetRoadMode(1);
            }
            FrameTerrain(grid.gameObject, new Bounds(center, size), controls,
                shot == "comparison" ? 76 : shot == "detail" ? 65 : 58, controls ? 0.50f : 0);
            grid.GetComponentInChildren<Light>().intensity = 0.72f;
        }

        static void OutlineRoadCell(G.HexGrid grid, G.HexCell cell)
        {
            var outline = new GameObject("Compared cell outline", typeof(LineRenderer));
            outline.transform.SetParent(grid.transform, false);
            var line = outline.GetComponent<LineRenderer>();
            line.sharedMaterial = grid.GetComponentInChildren<MeshRenderer>().sharedMaterial;
            line.useWorldSpace = false;
            line.loop = true;
            line.widthMultiplier = 0.25f;
            line.startColor = line.endColor = new Color(0.10f, 0.15f, 0.12f);
            line.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            line.positionCount = 24;
            for (int index = 0; index < line.positionCount; index++)
            {
                Vector3 a = G.HexMetrics.GetCorner(index / 4);
                Vector3 b = G.HexMetrics.GetCorner(index / 4 + 1);
                Vector3 point = cell.Position + Vector3.Lerp(a, b, (index % 4) / 4f) * G.HexMetrics.SolidFactor;
                line.SetPosition(index, G.HexMetrics.Perturb(point) + Vector3.up * 0.12f);
            }
        }

        static void WaterSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = H.HexMapScene.Build(2, 2, false, controls);
            H.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            for (int row = 0; row < grid.Height; row++)
            for (int column = 0; column < grid.Width; column++)
            {
                var cell = Cell(column, row);
                bool land = column < 4 || column == grid.Width - 1 || row < 2 || row > 7;
                cell.Elevation = land ? column < 2 ? 3 : 2 : 0;
                cell.WaterLevel = 2;
                cell.Color = H.HexMapEditor.Palette[land ? column < 2 ? 0 : 1 : 2];
            }
            if (shot == "comparison")
            {
                Cell(3, 4).Elevation = 4;
                Cell(2, 4).Elevation = 4;
                Cell(2, 4).SetOutgoingRiver(H.HexDirection.E);
                Cell(3, 4).SetOutgoingRiver(H.HexDirection.E);
            }
            else
            {
                for (int column = 1; column < 5; column++) Cell(column, 4).SetOutgoingRiver(H.HexDirection.E);
            }
            grid.Refresh();
            if (controls)
            {
                var editor = grid.GetComponent<H.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
                editor.SetWaterLevel(2);
            }
            Bounds frame = shot switch
            {
                "detail" => new Bounds((Cell(3, 4).Position + Cell(4, 4).Position) * 0.5f,
                    new Vector3(58, 15, 52)),
                "comparison" => new Bounds((Cell(3, 4).Position + Cell(4, 4).Position) * 0.5f + new Vector3(4, 0, 0),
                    new Vector3(34, 26, 30)),
                _ => new Bounds(Cell(4, 4).Position, new Vector3(157, 17, 139)),
            };
            FrameTerrain(grid.gameObject, frame, controls,
                shot == "comparison" ? 32 : shot == "detail" ? 63 : 57, controls ? 0.47f : 0,
                // The waterfall faces east, so look at it from the lake side.
                shot == "comparison" ? -105 : -15);
            grid.GetComponentInChildren<Light>().intensity = 0.72f;
        }
    }
}
