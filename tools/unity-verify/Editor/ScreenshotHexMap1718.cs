using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using L = CSharpLearn.HexMap.LimitedMovement;
using U = CSharpLearn.HexMap.Units;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanLimitedMovementAndUnits()
        {
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("17-limited-movement", shot, () => LimitedMovementSample(shot));
                yield return SearchMapShot("18-units", shot, () => UnitsSample(shot));
            }
        }

        static void LimitedMovementSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = L.HexMapScene.Build(2, 2, true, controls,
                noiseTexture: MutedCaptureNoise("HexMapLimitedMovementNoise"));
            L.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.TerrainTypeIndex = cell.Coordinates.Z < 4 ? 0 : 4;
            }
            bool roads = shot == "comparison";
            bool corridor = shot == "detail";
            if (corridor)
            {
                foreach (var cell in grid.Cells)
                    if (cell.Coordinates.Z != 4) cell.WaterLevel = 3;
            }
            if (controls) Cell(5, 4).WaterLevel = 3;
            if (roads)
            {
                Cell(2, 4).AddRoad(L.HexDirection.NE);
                for (int column = 2; column < 8; column++) Cell(column, 5).AddRoad(L.HexDirection.E);
                Cell(8, 5).AddRoad(L.HexDirection.SW);
            }
            grid.Refresh();
            grid.SetGridVisible(true);
            if (controls)
            {
                var editor = grid.GetComponent<L.HexMapEditor>();
                editor.SetEditMode(false);
                editor.SetGridVisible(true);
            }
            int speed = shot == "overview" || controls ? 24 : 12;
            L.HexCell goal = Cell(shot == "overview" ? 7 : 8, 4);
            grid.Search.FindPath(Cell(2, 4), goal, speed);
            int expected = controls ? 39 : roads ? 8 : corridor ? 34 : 29;
            if (!grid.Search.GoalReached || goal.Distance != expected)
                throw new InvalidOperationException("The limited-movement capture must reach cost " + expected + ".");
            if (controls) grid.GetComponent<L.HexMapEditor>().SetRoadMode(0);
            Debug.Log("Hex Map 17 " + shot + " cost=" + goal.Distance + " speed=" + speed +
                " turn=" + (goal.Distance - 1) / speed);
            FrameSearchCapture(grid.gameObject, (Cell(2, 4).Position + goal.Position) * 0.5f, controls);
        }

        static void UnitsSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = U.HexMapScene.Build(2, 2, true, controls,
                noiseTexture: MutedCaptureNoise("HexMapUnitsNoise"));
            U.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                int column = cell.Coordinates.X + cell.Coordinates.Z / 2;
                cell.TerrainTypeIndex = column < 4 ? 1 : column < 6 ? 0 : 3;
            }
            grid.SetGridVisible(true);
            if (shot == "overview")
            {
                grid.CreateUnit(Cell(3, 4), 150);
                grid.CreateUnit(Cell(5, 4), 150);
                grid.CreateUnit(Cell(7, 4), 150);
            }
            else if (shot == "comparison")
            {
                foreach (int column in new[] { 3, 5, 7 })
                {
                    U.HexUnit unit = grid.CreateUnit(Cell(column, 4), 150);
                    Cell(column, 4).Elevation = (column + 1) / 2;
                    unit.ValidateLocation();
                    if (unit.transform.localPosition != Cell(column, 4).Position)
                        throw new InvalidOperationException("The unit must follow its cell's edited height.");
                }
            }
            else if (shot == "detail")
            {
                grid.CreateUnit(Cell(3, 4), 150);
                grid.CreateUnit(Cell(4, 4), 150);
                grid.Search.FindPath(Cell(3, 4), Cell(5, 4), 24);
                if (!grid.Search.GoalReached || Cell(5, 4).Distance != 15 ||
                    grid.Search.GetPath().Contains(Cell(4, 4)))
                    throw new InvalidOperationException("The unit path must detour around the occupied cell with cost 15.");
            }
            else
            {
                U.HexUnit unit = grid.CreateUnit(Cell(3, 4), 150);
                grid.CreateUnit(Cell(6, 5), 150);
                var editor = grid.GetComponent<U.HexMapEditor>();
                editor.SetEditMode(false);
                editor.SetGridVisible(true);
                editor.GameUI.SelectUnit(Cell(3, 4));
                editor.GameUI.PreviewPath(Cell(5, 4));
                editor.GameUI.MoveSelectedUnit();
                editor.GameUI.enabled = false;
                if (unit.Location != Cell(5, 4) || Cell(3, 4).Unit != null)
                    throw new InvalidOperationException("The gameplay capture must move the selected unit and release its old cell.");
            }
            grid.Refresh();
            Vector3 center = Cell(5, 4).Position;
            if (controls) FrameGameplay(grid.gameObject, center, 61);
            else FrameTerrain(grid.gameObject, new Bounds(center, new Vector3(120, 28, 90)),
                false, shot == "comparison" ? 46 : 60, yaw: 0);
            grid.GetComponentInChildren<Light>().intensity = 0.65f;
            Debug.Log("Hex Map 18 " + shot + " units=" + grid.Units.Count);
        }
    }
}
