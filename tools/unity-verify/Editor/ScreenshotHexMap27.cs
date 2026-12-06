using System;
using System.Collections.Generic;
using UnityEngine;
using H = CSharpLearn.HexMap.Wrapping;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanWrapping()
        {
            foreach (string shot in new[] { "overview", "comparison", "detail", "gameplay" })
                yield return SearchMapShot("27-wrapping", shot, () => WrappingSample(shot));
        }

        static void WrappingSample(string shot)
        {
            var grid = H.HexMapScene.Build(8, 6, true, true);
            grid.GetComponentInChildren<H.HexMapCamera>().Locked = true;
            bool wrapping = shot != "comparison";
            grid.CreateMap(40, 30, wrapping);
            H.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            var editor = grid.GetComponent<H.HexMapEditor>();
            editor.SetEditMode(true);
            editor.SetGridVisible(true);
            if (shot == "detail")
            {
                var generator = grid.GetComponent<H.HexMapGenerator>();
                generator.UseFixedSeed = true;
                generator.Seed = 12345;
                generator.GenerateMap(40, 30, true);
                generator.SetDisplayMode(H.HexMapDisplayMode.Temperature);
                typeof(H.HexMapEditor).GetProperty("SelectedCell").SetValue(editor, Cell(0, 15).Index);
                grid.GetComponent<H.HexSearchOverlay>().SetEditedCell(Cell(0, 15));
                editor.OpenClimate();
            }
            else
            {
                foreach (var cell in grid.Cells)
                {
                    cell.Elevation = 2;
                    cell.TerrainTypeIndex = 1;
                    cell.WaterLevel = 0;
                }
                // East and west carry the same authored details in both edge photographs.
                for (int column = 0; column < 40; column++)
                {
                    if (column > 4 && column < 35) continue;
                    Cell(column, 18).WaterLevel = 3;
                    Cell(column, 18).TerrainTypeIndex = 2;
                    Cell(column, 17).FarmLevel = 2;
                    Cell(column, 16).Walled = true;
                    Cell(column, 14).PlantLevel = 3;
                    Cell(column, 12).Elevation = 3;
                    Cell(column, 12).TerrainTypeIndex = 4;
                    Cell(column, 15).AddRoad(H.HexDirection.E);
                    if (column < 4 || column > 35) Cell(column, 13).SetOutgoingRiver(H.HexDirection.E);
                }
                Cell(1, 16).UrbanLevel = 3;
                Cell(38, 16).UrbanLevel = 3;
                grid.Refresh();
                if (shot == "gameplay")
                {
                    grid.ShaderData.ImmediateMode = true;
                    var unit = grid.CreateUnit(Cell(38, 15), 90);
                    editor.SetEditMode(false);
                    editor.GameUI.SelectUnit(unit.Location);
                    editor.GameUI.PreviewPath(Cell(1, 15));
                    editor.GameUI.enabled = false;
                    if (!grid.Search.GoalReached || grid.Search.GetPath().Count != 4 || Cell(1, 15).Distance != 3)
                        throw new InvalidOperationException("Wrapping capture must cross 38, 39, 0, 1 with road cost 3.");
                }
            }
            grid.CenterMap(0);
            grid.ShaderData.Flush();
            Vector3 center = new Vector3(0, 6, Cell(0, 15).Position.z);
            FrameTerrain(grid.gameObject, new Bounds(center, new Vector3(170, 22, 125)),
                controls: true, pitch: 55, panelFraction: 0.28f, yaw: 0);
            grid.GetComponentInChildren<Light>().intensity = 0.75f;
            Debug.Log($"Hex Map 27 {shot} wrapping={grid.Wrapping} width={grid.Width} seam=(39,15)->(0,15) roadCost=3");
        }
    }
}
