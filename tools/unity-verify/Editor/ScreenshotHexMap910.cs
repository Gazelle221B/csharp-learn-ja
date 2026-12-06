using System.Collections.Generic;
using UnityEngine;
using I = CSharpLearn.HexMap.TerrainFeatures;
using J = CSharpLearn.HexMap.Walls;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanFeaturesAndWalls()
        {
            foreach (string view in new[] { "gameplay", "overview", "detail", "comparison" })
            {
                string shot = view;
                yield return Shot("09-terrain-features", shot, () => FeaturesSample(shot));
            }
            foreach (string view in new[] { "gameplay", "overview", "detail", "comparison" })
            {
                string shot = view;
                yield return Shot("10-walls", shot, () => WallsSample(shot));
            }
        }

        static void FeaturesSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = I.HexMapScene.Build(2, 2, false, controls);
            I.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.Color = I.HexMapEditor.Palette[1];
            }
            Bounds frame;
            if (shot == "comparison")
            {
                // Equal terrain and equal framing make the changed density visible.
                foreach (int row in new[] { 3, 6 })
                for (int column = 3; column <= 5; column++)
                {
                    Cell(column, row).UrbanLevel = row == 3 ? 1 : 3;
                    Cell(column, row).Color = I.HexMapEditor.Palette[0];
                }
                frame = new Bounds((Cell(4, 3).Position + Cell(4, 6).Position) * 0.5f,
                    new Vector3(71, 18, 74));
            }
            else if (shot == "detail")
            {
                Cell(4, 4).UrbanLevel = 3;
                Cell(4, 4).Color = I.HexMapEditor.Palette[0];
                Cell(5, 4).FarmLevel = 3;
                Cell(5, 4).Color = I.HexMapEditor.Palette[0];
                Cell(4, 5).PlantLevel = 3;
                frame = new Bounds((Cell(4, 4).Position + Cell(5, 4).Position + Cell(4, 5).Position) / 3,
                    new Vector3(52, 16, 42));
            }
            else
            {
                for (int row = 2; row <= 7; row++)
                for (int column = 2; column <= 7; column++)
                {
                    var cell = Cell(column, row);
                    if (column <= 3)
                    {
                        cell.UrbanLevel = row < 5 ? 2 : 3;
                        cell.Color = I.HexMapEditor.Palette[0];
                    }
                    else if (column <= 5)
                    {
                        cell.FarmLevel = 3;
                        cell.Color = I.HexMapEditor.Palette[0];
                    }
                    else cell.PlantLevel = 3;
                }
                for (int column = 2; column <= 6; column++) Cell(column, 4).AddRoad(I.HexDirection.E);
                for (int column = 2; column <= 6; column++) Cell(column, 6).SetOutgoingRiver(I.HexDirection.E);
                frame = new Bounds(Cell(4, 4).Position, new Vector3(134, 20, 117));
            }
            grid.Refresh();
            if (shot == "comparison")
            {
                foreach (int row in new[] { 3, 6 })
                for (int column = 3; column <= 5; column++)
                    OutlineFeatureCell(grid, Cell(column, row));
            }
            if (controls)
            {
                var editor = grid.GetComponent<I.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
                editor.SetUrbanLevel(3);
                editor.ApplyUrbanLevel = true;
            }
            FrameTerrain(grid.gameObject, frame, controls, shot == "comparison" ? 64 : 48,
                controls ? 0.55f : 0, -25);
            LightFeatures(grid.gameObject);
        }

        static void OutlineFeatureCell(I.HexGrid grid, I.HexCell cell)
        {
            var outline = new GameObject("Density comparison cell", typeof(LineRenderer));
            outline.transform.SetParent(grid.transform, false);
            var line = outline.GetComponent<LineRenderer>();
            line.sharedMaterial = grid.GetComponentInChildren<MeshRenderer>().sharedMaterial;
            line.useWorldSpace = false;
            line.loop = true;
            line.widthMultiplier = 0.2f;
            line.startColor = line.endColor = new Color(0.15f, 0.16f, 0.11f);
            line.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            line.positionCount = 24;
            for (int index = 0; index < line.positionCount; index++)
            {
                Vector3 a = I.HexMetrics.GetCorner(index / 4);
                Vector3 b = I.HexMetrics.GetCorner(index / 4 + 1);
                Vector3 point = cell.Position + Vector3.Lerp(a, b, (index % 4) / 4f) * I.HexMetrics.SolidFactor;
                line.SetPosition(index, I.HexMetrics.Perturb(point) + Vector3.up * 0.13f);
            }
        }

        static void WallsSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = J.HexMapScene.Build(2, 2, false, controls);
            J.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.Color = J.HexMapEditor.Palette[1];
            }
            Bounds frame;
            if (shot == "detail")
            {
                // The east boundary faces the camera, exposing the two capped wall ends.
                Cell(4, 4).Walled = true;
                Cell(4, 4).Color = J.HexMapEditor.Palette[0];
                Cell(4, 4).AddRoad(J.HexDirection.E);
                Cell(3, 4).AddRoad(J.HexDirection.E);
                Cell(5, 4).AddRoad(J.HexDirection.E);
                frame = new Bounds((Cell(4, 4).Position + Cell(5, 4).Position) * 0.5f,
                    new Vector3(40, 14, 31));
            }
            else if (shot == "comparison")
            {
                // The upper edge has a one-level slope; the lower edge has a two-level cliff.
                foreach (int row in new[] { 3, 6 })
                {
                    Cell(4, row).Walled = true;
                    Cell(4, row).Color = J.HexMapEditor.Palette[0];
                    Cell(5, row).Elevation = row == 6 ? 3 : 4;
                    Cell(5, row).Color = J.HexMapEditor.Palette[0];
                }
                frame = new Bounds((Cell(4, 3).Position + Cell(5, 6).Position) * 0.5f,
                    new Vector3(65, 23, 74));
            }
            else
            {
                for (int row = 3; row <= 6; row++)
                for (int column = 3; column <= 5; column++)
                {
                    Cell(column, row).Walled = true;
                    Cell(column, row).Color = J.HexMapEditor.Palette[0];
                    Cell(column, row).UrbanLevel = 1;
                }
                for (int column = 2; column <= 7; column++) Cell(column, 4).AddRoad(J.HexDirection.E);
                for (int column = 2; column <= 6; column++) Cell(column, 6).SetOutgoingRiver(J.HexDirection.E);
                for (int row = 3; row <= 6; row++) Cell(7, row).PlantLevel = 2;
                frame = new Bounds(Cell(4, 4).Position, new Vector3(129, 20, 112));
            }
            grid.Refresh();
            if (controls)
            {
                var editor = grid.GetComponent<J.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
            }
            FrameTerrain(grid.gameObject, frame, controls,
                shot == "detail" ? 35 : shot == "comparison" ? 48 : 51,
                controls ? 0.55f : 0, shot == "detail" ? -90 : shot == "comparison" ? 45 : -45);
            LightFeatures(grid.gameObject);
        }

        static void LightFeatures(GameObject root)
        {
            var light = root.GetComponentInChildren<Light>();
            light.intensity = 0.85f;
            light.transform.rotation = Quaternion.Euler(48, -35, 0);
            light.shadows = LightShadows.None;
        }
    }
}
