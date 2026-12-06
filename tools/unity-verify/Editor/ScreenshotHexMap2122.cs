using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using E21 = CSharpLearn.HexMap.Exploration;
using V22 = CSharpLearn.HexMap.AdvancedVision;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanExplorationAndVision()
        {
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("21-exploration", shot, () => ExplorationSample(shot));
            }
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("22-advanced-vision", shot, () => AdvancedVisionSample(shot));
            }
        }

        static void ExplorationSample(string shot)
        {
            var grid = E21.HexMapScene.Build(2, 2, true, true,
                noiseTexture: MutedCaptureNoise("HexMapExplorationNoise"));
            E21.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                int column = cell.Coordinates.X + cell.Coordinates.Z / 2;
                cell.TerrainTypeIndex = column < 4 ? 1 : column < 7 ? 0 : 3;
            }
            Cell(2, 6).WaterLevel = 3;
            Cell(3, 6).WaterLevel = 3;
            Cell(1, 7).UrbanLevel = 2;
            Cell(8, 7).Elevation = 3;
            grid.Refresh();
            grid.SetGridVisible(true);
            E21.HexUnit unit = grid.CreateUnit(Cell(3, 4), 150);
            unit.TravelPaused = true;
            unit.Travel(new List<E21.HexCell> { Cell(3, 4), Cell(4, 4), Cell(5, 4), Cell(6, 4) });
            unit.AdvanceTravel(unit.RotationDuration + 10f);
            bool editing = shot == "comparison";
            var editor = grid.GetComponent<E21.HexMapEditor>();
            if (shot == "gameplay")
            {
                string path = Path.Combine(Path.GetTempPath(), "hex-exploration-capture-" + Guid.NewGuid().ToString("N") + ".map");
                try
                {
                    editor.SaveMap(path);
                    grid.ClearUnits();
                    editor.LoadMap(path);
                    unit = Cell(6, 4).Unit;
                    if (unit == null || !Cell(2, 4).IsExplored)
                        throw new InvalidOperationException("Loading must preserve the explored cells and restore the unit.");
                }
                finally { File.Delete(path); }
            }
            editor.SetEditMode(editing);
            editor.SetGridVisible(true);
            if (!editing)
            {
                editor.GameUI.SelectUnit(unit.Location);
                if (shot != "overview") editor.GameUI.PreviewPath(Cell(shot == "detail" ? 2 : 4, 4));
                editor.GameUI.enabled = false;
            }
            grid.ShaderData.Flush();
            if (!Cell(2, 4).IsExplored || Cell(2, 4).IsVisible ||
                !unit.Location.IsVisible || Cell(0, 9).IsExplored)
                throw new InvalidOperationException("Exploration capture requires remembered, visible, and unknown cells.");
            if (shot == "detail" && !grid.Search.GoalReached)
                throw new InvalidOperationException("The remembered route must remain reachable.");
            Vector3 center = Cell(4, 4).Position;
            FrameGameplay(grid.gameObject, center, editing ? 92 : 84);
            grid.GetComponentInChildren<Light>().intensity = 0.65f;
            Debug.Log("Hex Map 21 " + shot + " explored old cell=" + Cell(2, 4).IsExplored +
                " old visible=" + Cell(2, 4).IsVisible + " editing=" + editing);
        }

        static void AdvancedVisionSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = V22.HexMapScene.Build(2, 2, true, true,
                noiseTexture: MutedCaptureNoise("HexMapAdvancedVisionNoise"));
            V22.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            grid.ShaderData.ImmediateMode = true;
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = shot == "comparison" || controls ? 2 : 0;
                int column = cell.Coordinates.X + cell.Coordinates.Z / 2;
                cell.TerrainTypeIndex = column < 4 ? 1 : column < 7 ? 0 : 3;
            }
            if (shot == "overview") Cell(4, 4).Elevation = 3;
            if (shot == "detail")
                for (int row = 1; row < grid.Height - 1; row++) Cell(5, row).Elevation = 3;
            grid.Refresh();
            grid.SetGridVisible(true);
            V22.HexCell start = Cell(controls ? 1 : shot == "comparison" ? 3 : 4, 4);
            V22.HexUnit unit = grid.CreateUnit(start, 150);
            grid.ResetVisibility();
            grid.ShaderData.Flush();
            if (shot == "comparison")
            {
                grid.ShaderData.ImmediateMode = false;
                unit.TravelPaused = true;
                unit.Travel(new List<V22.HexCell> { Cell(3, 4), Cell(4, 4), Cell(5, 4), Cell(6, 4) });
                unit.AdvanceTravel(unit.RotationDuration + 10f);
                grid.ShaderData.AdvanceTransitions(0.5f);
                grid.ShaderData.Flush();
                // Freeze this exact intermediate value across the GameView's capture frames.
                grid.ShaderData.enabled = false;
                Color32 remembered = grid.ShaderData.GetData(Cell(2, 4).Index);
                if (remembered.r != 128 || remembered.g != 255)
                    throw new InvalidOperationException("Half-second capture requires remembered cell R=128, G=255.");
                Debug.Log("Hex Map 22 fixed time=0.5 old cell R=" + remembered.r + " G=" + remembered.g);
            }
            var editor = grid.GetComponent<V22.HexMapEditor>();
            editor.SetEditMode(false);
            editor.SetGridVisible(true);
            editor.GameUI.SelectUnit(unit.Location);
            if (controls) editor.GameUI.PreviewPath(Cell(3, 4));
            editor.GameUI.enabled = false;
            grid.ShaderData.Flush();
            if (controls && (Cell(0, 4).Explorable || Cell(0, 4).IsExplored || Cell(0, 4).IsVisible))
                throw new InvalidOperationException("Border cells must remain unknown beside the visible unit.");
            if (shot == "detail" && Cell(6, 4).IsVisible)
                throw new InvalidOperationException("The ridge must prevent sight reaching the cell behind it.");
            Vector3 center = controls ? Cell(2, 4).Position : Cell(4, 4).Position;
            FrameGameplay(grid.gameObject, center, controls ? 76 : 88);
            grid.GetComponentInChildren<Light>().intensity = 0.65f;
            Debug.Log("Hex Map 22 " + shot + " viewpoint=" + start.ViewElevation);
        }
    }
}
