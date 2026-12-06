using System;
using System.Collections.Generic;
using UnityEngine;
using A19 = CSharpLearn.HexMap.AnimatingMovement;
using F20 = CSharpLearn.HexMap.FogOfWar;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanAnimationAndFog()
        {
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("19-animating-movement", shot, () => AnimatedMovementSample(shot));
            }
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("20-fog-of-war", shot, () => FogOfWarSample(shot));
            }
        }

        static void AnimatedMovementSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = A19.HexMapScene.Build(2, 2, true, controls,
                noiseTexture: MutedCaptureNoise("HexMapAnimatingMovementNoise"));
            A19.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                int column = cell.Coordinates.X + cell.Coordinates.Z / 2;
                cell.TerrainTypeIndex = column < 4 ? 1 : column < 6 ? 0 : 3;
            }
            if (controls)
            {
                Cell(4, 5).WaterLevel = 3;
                Cell(5, 5).WaterLevel = 3;
                Cell(7, 4).Elevation = 3;
            }
            grid.Refresh();
            grid.SetGridVisible(true);
            var path = new List<A19.HexCell> { Cell(3, 3), Cell(4, 3), Cell(4, 4), Cell(5, 4), Cell(6, 4) };
            // The road makes the preview choose the same four edges used by the animation.
            for (int index = 0; index < path.Count - 1; index++)
            for (A19.HexDirection direction = A19.HexDirection.NE; direction <= A19.HexDirection.NW; direction++)
                if (path[index].GetNeighbor(direction) == path[index + 1]) path[index].AddRoad(direction);
            grid.Refresh();
            A19.HexUnit unit = grid.CreateUnit(path[0], 210);
            unit.TravelPaused = true;
            if (controls)
            {
                var editor = grid.GetComponent<A19.HexMapEditor>();
                editor.SetEditMode(false);
                editor.SetGridVisible(true);
                editor.GameUI.SelectUnit(path[0]);
                editor.GameUI.PreviewPath(path[^1]);
                editor.GameUI.MoveSelectedUnit();
                editor.GameUI.enabled = false;
                unit.AdvanceTravel(unit.RotationDuration + 0.625f);
            }
            else if (shot == "overview")
            {
                grid.Search.FindPath(path[0], path[^1], 24);
                if (!grid.Search.GoalReached || grid.Search.GetPath().Count != path.Count)
                    throw new InvalidOperationException("The before-movement capture must show a reachable path.");
            }
            else
            {
                unit.Travel(path);
                unit.AdvanceTravel(unit.RotationDuration + (shot == "detail" ? 0.375f : 10f));
                grid.Search.SelectStart(unit.Location);
                if (shot == "detail" && (!unit.IsTraveling || unit.transform.localPosition == unit.Location.Position))
                    throw new InvalidOperationException("The mid-movement capture must freeze an unfinished curve.");
                if (shot == "comparison" && (unit.IsTraveling || unit.transform.localPosition != path[^1].Position))
                    throw new InvalidOperationException("The arrival capture must end exactly at the reserved destination.");
            }
            Vector3 center = (path[0].Position + path[^1].Position) * 0.5f;
            if (controls) FrameGameplay(grid.gameObject, center, 58);
            else FrameTerrain(grid.gameObject, new Bounds(center, new Vector3(115, 20, 86)), false, 64, yaw: 0);
            grid.GetComponentInChildren<Light>().intensity = 0.65f;
            Debug.Log("Hex Map 19 " + shot + " position=" + unit.transform.localPosition +
                " destination=" + unit.Location.Coordinates + " traveling=" + unit.IsTraveling);
        }

        static void FogOfWarSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = F20.HexMapScene.Build(2, 2, false, controls,
                noiseTexture: MutedCaptureNoise("HexMapFogOfWarNoise"));
            F20.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                int column = cell.Coordinates.X + cell.Coordinates.Z / 2;
                cell.TerrainTypeIndex = column < 4 ? 1 : column < 7 ? 0 : 3;
            }
            if (controls)
            {
                Cell(4, 6).WaterLevel = 3;
                Cell(5, 6).WaterLevel = 3;
                Cell(7, 3).UrbanLevel = 2;
            }
            grid.Refresh();
            grid.SetGridVisible(true);
            F20.HexUnit first = grid.CreateUnit(Cell(3, 4), 150);
            if (shot == "detail")
            {
                grid.CreateUnit(Cell(6, 4), 210);
                if (Cell(4, 4).VisibilityCount != 2)
                    throw new InvalidOperationException("The overlap capture must include a cell watched by two units.");
            }
            else if (shot == "comparison")
            {
                first.TravelPaused = true;
                first.Travel(new List<F20.HexCell>
                {
                    Cell(3, 4), Cell(4, 4), Cell(5, 4), Cell(6, 4), Cell(7, 4)
                });
                first.AdvanceTravel(first.RotationDuration + 10f);
                if (Cell(2, 4).IsVisible || !Cell(8, 4).IsVisible)
                    throw new InvalidOperationException("Arrival must darken the departed range and reveal the destination range.");
            }
            if (controls)
            {
                var editor = grid.GetComponent<F20.HexMapEditor>();
                editor.SetEditMode(false);
                editor.SetGridVisible(true);
                editor.GameUI.SelectUnit(first.Location);
                editor.GameUI.PreviewPath(Cell(5, 4));
                editor.GameUI.enabled = false;
            }
            else grid.Search.SelectStart(first.Location);
            grid.SetEditMode(false);
            grid.ShaderData.Flush();
            Vector3 center = Cell(5, 4).Position;
            if (controls) FrameGameplay(grid.gameObject, center, 80);
            else FrameTerrain(grid.gameObject, new Bounds(center, new Vector3(186, 20, 142)), false, 74, yaw: 0);
            grid.GetComponentInChildren<Light>().intensity = 0.65f;
            int visible = 0, overlap = 0;
            foreach (var cell in grid.Cells)
            {
                if (cell.IsVisible) visible++;
                if (cell.VisibilityCount > 1) overlap++;
            }
            if (shot == "overview" && (visible == 0 || !first.Location.IsVisible || Cell(9, 9).IsVisible))
                throw new InvalidOperationException("A single viewer must reveal its own range and leave distant cells dark.");
            Debug.Log("Hex Map 20 " + shot + " visible=" + visible + " overlap=" + overlap);
        }
    }
}
