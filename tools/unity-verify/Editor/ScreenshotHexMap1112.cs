using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using K = CSharpLearn.HexMap.MoreFeatures;
using L = CSharpLearn.HexMap.SavingAndLoading;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanMoreFeaturesAndSaving()
        {
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return Shot("11-more-features", shot, () => MoreFeaturesSample(shot));
                yield return Shot("12-saving-and-loading", shot, () => SavingSample(shot));
            }
        }

        static void MoreFeaturesSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = K.HexMapScene.Build(2, 2, false, controls);
            K.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.Color = K.HexMapEditor.Palette[1];
            }

            Bounds frame;
            if (shot == "comparison")
            {
                Cell(4, 3).UrbanLevel = 3;
                Cell(4, 3).Color = K.HexMapEditor.Palette[0];
                Cell(4, 6).UrbanLevel = 3;
                Cell(4, 6).SpecialIndex = 1;
                Cell(4, 6).Color = K.HexMapEditor.Palette[0];
                frame = new Bounds((Cell(4, 3).Position + Cell(4, 6).Position) * 0.5f,
                    new Vector3(40, 22, 72));
            }
            else
            {
                // A straight river and two roads on opposite banks require a bridge in the middle cell.
                for (int column = 2; column <= 6; column++)
                    Cell(column, 4).SetOutgoingRiver(K.HexDirection.E);
                Cell(4, 4).AddRoad(K.HexDirection.NE);
                Cell(4, 4).AddRoad(K.HexDirection.SW);
                if (shot == "detail")
                {
                    frame = new Bounds(Cell(4, 4).Position, new Vector3(39, 17, 34));
                }
                else
                {
                    for (int row = 5; row <= 7; row++)
                    for (int column = 3; column <= 5; column++)
                    {
                        Cell(column, row).Walled = true;
                        Cell(column, row).Color = K.HexMapEditor.Palette[0];
                        Cell(column, row).UrbanLevel = 1;
                    }
                    Cell(4, 6).SpecialIndex = 1;
                    Cell(7, 6).SpecialIndex = 2;
                    Cell(7, 3).SpecialIndex = 3;
                    frame = new Bounds(Cell(4, 5).Position, new Vector3(130, 28, 112));
                }
            }
            grid.Refresh();
            if (controls)
            {
                var editor = grid.GetComponent<K.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
                editor.SetSpecialIndex(1);
                editor.ApplySpecialIndex = true;
            }
            FrameTerrain(grid.gameObject, frame, controls,
                shot == "detail" ? 41 : shot == "comparison" ? 60 : 49,
                controls ? 0.61f : 0, shot == "detail" ? -40 : -25);
            if (controls)
                FrameGameplayBand(grid.gameObject, Cell(4, 5).Position + Vector3.up * 3,
                    new Rect(0, 0.55f, 1, 0.36f), 42);
            LightFeatures(grid.gameObject);
        }

        static void SavingSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = L.HexMapScene.Build(4, 3, false, controls);
            L.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.TerrainTypeIndex = 1;
            }
            for (int row = 3; row <= 6; row++)
            for (int column = 3; column <= 5; column++)
            {
                Cell(column, row).Walled = true;
                Cell(column, row).TerrainTypeIndex = 0;
                Cell(column, row).UrbanLevel = 1;
            }
            Cell(4, 5).SpecialIndex = 1;
            Cell(7, 5).PlantLevel = 3;
            for (int column = 2; column <= 6; column++)
                Cell(column, 3).SetOutgoingRiver(L.HexDirection.E);
            for (int column = 2; column <= 6; column++)
                Cell(column, 4).AddRoad(L.HexDirection.E);

            string path = Path.Combine(Path.GetTempPath(), "hex-map-capture-" + Guid.NewGuid().ToString("N") + ".map");
            try
            {
                if (controls) grid.GetComponent<L.HexMapEditor>().SaveMap(path);
                else L.HexMapFile.Save(grid, path);
                // The changed castle, cliff, terrain, road, and river all have to survive the round trip.
                Cell(4, 5).SpecialIndex = 0;
                Cell(4, 5).TerrainTypeIndex = 3;
                Cell(4, 5).Elevation = 5;
                Cell(4, 5).Walled = false;
                Cell(4, 3).RemoveRiver();
                Cell(4, 4).RemoveRoads();
                if (shot != "detail")
                {
                    if (controls) grid.GetComponent<L.HexMapEditor>().LoadMap(path);
                    else L.HexMapFile.Load(grid, path);
                }
            }
            finally
            {
                if (File.Exists(path)) File.Delete(path);
            }
            grid.Refresh();
            if (controls)
            {
                var editor = grid.GetComponent<L.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
            }
            Bounds frame = shot == "detail" || shot == "comparison"
                ? new Bounds(Cell(4, 4).Position + Vector3.up * 3, new Vector3(69, 26, 65))
                : new Bounds(Cell(4, 4).Position, new Vector3(125, 28, 109));
            FrameTerrain(grid.gameObject, frame, controls, 49,
                controls ? 0.66f : 0, -25);
            if (controls)
                FrameGameplayBand(grid.gameObject,
                    (Cell(4, 4).Position + Cell(4, 5).Position) * 0.5f + Vector3.up * 3,
                    new Rect(0, 0.55f, 1, 0.26f), 32);
            LightFeatures(grid.gameObject);
        }

        static void FrameGameplayBand(GameObject root, Vector3 target, Rect viewport, float size)
        {
            // Reserve the gap between the upper buttons and the lower editing controls for the map.
            var camera = root.GetComponentInChildren<Camera>();
            Quaternion rotation = Quaternion.Euler(49, -25, 0);
            camera.rect = viewport;
            camera.orthographicSize = size;
            camera.transform.SetPositionAndRotation(target - rotation * Vector3.forward * 150, rotation);
        }
    }
}
