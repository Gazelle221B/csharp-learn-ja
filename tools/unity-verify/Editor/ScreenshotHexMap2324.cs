using System;
using System.Collections.Generic;
using UnityEngine;
using G23 = CSharpLearn.HexMap.GeneratingLand;
using R24 = CSharpLearn.HexMap.RegionsAndErosion;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanLandAndErosion()
        {
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("23-generating-land", shot, () => GeneratingLandSample(shot));
            }
            foreach (string view in new[] { "overview", "comparison", "detail", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("24-regions-and-erosion", shot, () => RegionsAndErosionSample(shot));
            }
        }

        static void GeneratingLandSample(string shot)
        {
            var grid = G23.HexMapScene.Build(8, 6, true, true);
            var generator = grid.GetComponent<G23.HexMapGenerator>();
            generator.Seed = 12345;
            generator.UseFixedSeed = true;
            generator.LandPercentage = shot == "comparison" ? 35 : shot == "gameplay" ? 65 : 50;
            generator.GenerateMap(40, 30);
            var editor = grid.GetComponent<G23.HexMapEditor>();
            editor.SetEditMode(true);
            editor.SetGridVisible(true);
            grid.ShaderData.Flush();
            int land = 0, min = int.MaxValue, max = int.MinValue;
            G23.HexCell highest = grid.Cells[0];
            foreach (var cell in grid.Cells)
            {
                if (!cell.IsUnderwater) land++;
                min = Mathf.Min(min, cell.Elevation);
                max = Mathf.Max(max, cell.Elevation);
                if (cell.Elevation > highest.Elevation) highest = cell;
            }
            if (land <= 0 || land >= grid.Cells.Length || max <= min)
                throw new InvalidOperationException("Generated-land capture requires sea, land, and different elevations.");
            Vector3 center = (grid.Cells[0].Position + grid.Cells[^1].Position) * 0.5f;
            center.y = 12;
            if (shot == "detail")
            {
                // Look from the side, so slopes and cliffs show their height.
                FrameGameplay(grid.gameObject, highest.Position, 78);
                grid.GetComponentInChildren<Light>().intensity = 0.65f;
            }
            else FrameGeneratedMap(grid.gameObject, center, 340);
            if (shot != "detail") editor.Menu.OpenNew();
            Debug.Log($"Hex Map 23 {shot} seed={generator.Seed} requested={generator.LandPercentage}% cells={grid.Cells.Length} land={land} min={min} max={max} highest={highest.Coordinates} center(20,15)={grid.Cells[20 + 15 * grid.Width].Elevation}");
        }

        static void RegionsAndErosionSample(string shot)
        {
            var grid = R24.HexMapScene.Build(8, 6, true, true);
            var generator = grid.GetComponent<R24.HexMapGenerator>();
            generator.Seed = 12345;
            generator.UseFixedSeed = true;
            generator.LandPercentage = 50;
            generator.RegionCount = shot == "overview" ? 1 : 4;
            generator.ErosionPercentage = shot == "detail" ? 100 : shot == "gameplay" ? 50 : 0;
            generator.GenerateMap(40, 30);
            var editor = grid.GetComponent<R24.HexMapEditor>();
            editor.SetEditMode(true);
            editor.SetGridVisible(true);
            grid.ShaderData.Flush();
            int land = 0, min = int.MaxValue, max = int.MinValue, erodible = 0;
            foreach (var cell in grid.Cells)
            {
                if (!cell.IsUnderwater) land++;
                min = Mathf.Min(min, cell.Elevation);
                max = Mathf.Max(max, cell.Elevation);
                for (R24.HexDirection direction = R24.HexDirection.NE; direction <= R24.HexDirection.NW; direction++)
                {
                    var neighbor = cell.GetNeighbor(direction);
                    if (neighbor != null && neighbor.Elevation <= cell.Elevation - 2)
                    {
                        erodible++;
                        break;
                    }
                }
            }
            if (land <= 0 || land >= grid.Cells.Length)
                throw new InvalidOperationException("Regions capture requires both sea and land.");
            if (shot == "detail" && erodible != 0)
                throw new InvalidOperationException("Full erosion must remove all erodible cells.");
            Vector3 center = (grid.Cells[0].Position + grid.Cells[^1].Position) * 0.5f;
            center.y = 12;
            FrameGeneratedMap(grid.gameObject, center, 340);
            editor.Menu.OpenNew();
            Debug.Log($"Hex Map 24 {shot} seed={generator.Seed} regions={generator.RegionCount} erosion={generator.ErosionPercentage}% cells={grid.Cells.Length} land={land} erodible={erodible} min={min} max={max} center(20,15)={grid.Cells[20 + 15 * grid.Width].Elevation}");
        }

        static void FrameGeneratedMap(GameObject root, Vector3 center, float size)
        {
            Camera camera = root.GetComponentInChildren<Camera>();
            Quaternion rotation = Quaternion.Euler(60, 0, 0);
            camera.rect = new Rect(0, 0, 1, 1);
            camera.orthographic = true;
            camera.orthographicSize = size;
            camera.farClipPlane = 4000;
            center -= rotation * Vector3.up * (size * 0.30f);
            camera.transform.SetPositionAndRotation(center - rotation * Vector3.forward * 1200, rotation);
            root.GetComponentInChildren<Light>().intensity = 0.65f;
        }
    }
}
