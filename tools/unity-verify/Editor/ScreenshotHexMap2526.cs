using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using W = CSharpLearn.HexMap.WaterCycle;
using B = CSharpLearn.HexMap.BiomesAndRivers;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanClimateAndRivers()
        {
            foreach (string shot in new[] { "overview", "comparison", "gameplay", "detail" })
            {
                yield return SearchMapShot("25-water-cycle", shot, () => WaterCycleSample(shot));
                yield return SearchMapShot("26-biomes-and-rivers", shot, () => BiomesAndRiversSample(shot));
            }
        }

        static void WaterCycleSample(string shot)
        {
            var grid = W.HexMapScene.Build(8, 6, true, true);
            var generator = grid.GetComponent<W.HexMapGenerator>();
            generator.UseFixedSeed = true;
            generator.Seed = 12345;
            generator.WindStrength = shot == "gameplay" ? 1 : 4;
            generator.GenerateMap(40, 30);
            var editor = grid.GetComponent<W.HexMapEditor>();
            editor.SetEditMode(true);
            editor.SetGridVisible(true);
            generator.SetDisplayMode(shot == "overview" ? W.HexMapDisplayMode.Terrain :
                shot == "detail" ? W.HexMapDisplayMode.Clouds : W.HexMapDisplayMode.Moisture);
            var highCell = grid.Cells.OrderByDescending(cell => cell.Elevation).First();
            if (shot != "overview")
            {
                // The reader clicks a cell first; its value appears above the buttons.
                var selected = shot == "detail" ? highCell : grid.Cells[20 + 15 * grid.Width];
                typeof(W.HexMapEditor).GetProperty("SelectedCell").SetValue(editor, selected.Index);
                grid.GetComponent<W.HexSearchOverlay>().SetEditedCell(selected);
            }
            editor.OpenClimate();
            grid.ShaderData.Flush();
            if (shot == "detail")
            {
                FrameGeneratedMap(grid.gameObject, highCell.Position, 123);
            }
            else
            {
                Vector3 center = (grid.Cells[0].Position + grid.Cells[^1].Position) * 0.5f;
                center.y = 12;
                FrameGeneratedMap(grid.gameObject, center, 340);
            }
            var sample = grid.Cells[20 + 15 * grid.Width];
            var climate = generator.Climate[sample.Index];
            if (generator.LandCellCount <= 0 || generator.LandCellCount >= 1200 || generator.Climate.Count != 1200)
                throw new InvalidOperationException("Water cycle capture needs sea and land on a 40 by 30 grid.");
            Debug.Log(FormattableString.Invariant(
                $"Hex Map 25 {shot} seed={generator.Seed} land={generator.LandCellCount} wind={generator.WindStrength} cell(20,15) elevation={sample.Elevation} moisture={climate.Moisture:F6} clouds={climate.Clouds:F6}"));
        }

        static void BiomesAndRiversSample(string shot)
        {
            var grid = B.HexMapScene.Build(8, 6, true, true);
            var generator = grid.GetComponent<B.HexMapGenerator>();
            generator.UseFixedSeed = true;
            generator.Seed = 12345;
            generator.RiverPercentage = shot == "gameplay" ? 0 : 10;
            generator.GenerateMap(40, 30);
            var editor = grid.GetComponent<B.HexMapEditor>();
            editor.SetEditMode(true);
            editor.SetGridVisible(true);
            generator.SetDisplayMode(shot == "comparison" ? B.HexMapDisplayMode.Temperature : B.HexMapDisplayMode.Terrain);
            if (shot == "comparison")
            {
                typeof(B.HexMapEditor).GetProperty("SelectedCell").SetValue(editor, 20 + 15 * grid.Width);
                grid.GetComponent<B.HexSearchOverlay>().SetEditedCell(grid.Cells[20 + 15 * grid.Width]);
                editor.OpenClimate();
            }
            else editor.Menu.OpenNew();
            grid.ShaderData.Flush();
            var sample = grid.Cells[20 + 15 * grid.Width];
            int rivers = grid.Cells.Count(cell => cell.HasRiver);
            if (shot == "gameplay" ? rivers != 0 : rivers == 0)
                throw new InvalidOperationException("Biome capture did not generate the expected presence or absence of rivers.");
            if (shot == "detail" || shot == "gameplay")
            {
                var basin = grid.Cells[6 + 12 * grid.Width];
                if (shot == "detail" && (!basin.HasIncomingRiver || !basin.IsUnderwater || basin.WaterLevel != 5))
                    throw new InvalidOperationException("The river capture needs the inland lake at (6,12).");
                Vector3 center = basin.Position;
                center.y = 12;
                FrameTerrain(grid.gameObject, new Bounds(center, new Vector3(127, 21, 94)),
                    controls: true, pitch: 51, panelFraction: 0.28f, yaw: -12);
                grid.GetComponentInChildren<Light>().intensity = 0.65f;
                Debug.Log($"Hex Map 26 {shot} cell(6,12) elevation={basin.Elevation} water={basin.WaterLevel}");
            }
            else
            {
                Vector3 center = (grid.Cells[0].Position + grid.Cells[^1].Position) * 0.5f;
                center.y = 12;
                FrameGeneratedMap(grid.gameObject, center, 340);
            }
            Debug.Log(FormattableString.Invariant(
                $"Hex Map 26 {shot} seed={generator.Seed} land={generator.LandCellCount} river%={generator.RiverPercentage} riverCells={rivers} budget={generator.RemainingRiverBudget} cell(20,15) elevation={sample.Elevation} temperature={generator.DetermineTemperature(sample):F6}"));
        }
    }
}
