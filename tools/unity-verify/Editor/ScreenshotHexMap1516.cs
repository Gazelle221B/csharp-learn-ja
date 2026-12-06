using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using O = CSharpLearn.HexMap.Distances;
using P = CSharpLearn.HexMap.Pathfinding;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static IEnumerable<Screenshot> PlanDistancesAndPathfinding()
        {
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return SearchMapShot("15-distances", shot, () => DistancesSample(shot));
                yield return SearchMapShot("16-pathfinding", shot, () => PathfindingSample(shot));
            }
        }

        static Screenshot SearchMapShot(string slug, string name, Action build) => new Screenshot(
            "hex-map/" + slug + "/" + name, "GameView", 1040, 840,
            () => new GameObject("Hex Map search capture"), play: true, playFrames: 4,
            beforePlayFrame: frame => { if (frame == 0) build(); },
            restoreWindow: () =>
            {
                if (captureNoise != null) UnityEngine.Object.DestroyImmediate(captureNoise);
                captureNoise = null;
            }, afterCapture: RemoveSearchCaptureToolbar);

        static void RemoveSearchCaptureToolbar(string file)
        {
            var source = new Texture2D(2, 2, TextureFormat.RGBA32, false);
            Texture2D cropped = null;
            try
            {
                source.LoadImage(File.ReadAllBytes(file));
                const int toolbarHeight = 20;
                cropped = new Texture2D(source.width, source.height - toolbarHeight, TextureFormat.RGBA32, false);
                cropped.SetPixels(source.GetPixels(0, 0, source.width, source.height - toolbarHeight));
                cropped.Apply();
                File.WriteAllBytes(file, cropped.EncodeToPNG());
            }
            finally
            {
                UnityEngine.Object.DestroyImmediate(source);
                if (cropped != null) UnityEngine.Object.DestroyImmediate(cropped);
            }
        }

        static void DistancesSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = O.HexMapScene.Build(2, 2, true, controls,
                noiseTexture: MutedCaptureNoise("HexMapDistancesNoise"));
            O.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.TerrainTypeIndex = cell.Coordinates.Z < 4 ? 0 : 4;
            }
            if (shot == "detail")
                for (int row = 2; row <= 6; row++)
                    Cell(5, row).WaterLevel = 3;
            if (shot is "comparison" or "gameplay")
            {
                Cell(3, 4).AddRoad(O.HexDirection.NE);
                for (int column = 3; column < 7; column++) Cell(column, 5).AddRoad(O.HexDirection.E);
                Cell(7, 5).AddRoad(O.HexDirection.SW);
            }
            grid.Refresh();
            grid.SetGridVisible(true);
            if (controls)
            {
                var editor = grid.GetComponent<O.HexMapEditor>();
                editor.SetEditMode(false);
                editor.SetGridVisible(true);
            }
            if (shot == "overview") grid.Search.MeasureDirectly(Cell(3, 4), false);
            else if (shot == "detail") grid.Search.FindStepsTo(Cell(3, 4), false);
            else grid.Search.FindDistancesTo(Cell(3, 4), false);
            if (shot == "overview" && Cell(7, 4).Distance != 4)
                throw new InvalidOperationException("The coordinate-distance capture must show distance 4.");
            if ((shot is "comparison" or "gameplay") && Cell(7, 4).Distance != 6)
                throw new InvalidOperationException("The road-distance capture must show cost 6.");
            if (shot == "detail" && Cell(7, 4).Distance != 7)
                throw new InvalidOperationException("The water-detour capture must show seven steps.");
            Debug.Log("Hex Map 15 " + shot + " target distance " + Cell(7, 4).Distance);
            FrameSearchCapture(grid.gameObject, Cell(5, 4).Position, controls);
        }

        static void PathfindingSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = P.HexMapScene.Build(2, 2, true, controls,
                noiseTexture: MutedCaptureNoise("HexMapPathfindingNoise"));
            P.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            foreach (var cell in grid.Cells)
            {
                cell.Elevation = 2;
                cell.TerrainTypeIndex = cell.Coordinates.Z < 4 ? 0 : 4;
            }
            bool lake = shot == "detail";
            bool roads = shot is "overview" or "gameplay";
            if (lake)
                for (int row = 2; row <= 6; row++)
                    Cell(5, row).WaterLevel = 3;
            if (roads)
            {
                Cell(3, 4).AddRoad(P.HexDirection.NE);
                for (int column = 3; column < 7; column++) Cell(column, 5).AddRoad(P.HexDirection.E);
                Cell(7, 5).AddRoad(P.HexDirection.SW);
            }
            grid.Refresh();
            grid.SetGridVisible(true);
            if (controls)
            {
                var editor = grid.GetComponent<P.HexMapEditor>();
                editor.SetEditMode(false);
                editor.SetGridVisible(true);
            }
            grid.Search.FindPath(Cell(3, 4), Cell(7, 4), false);
            if (controls)
            {
                var editor = grid.GetComponent<P.HexMapEditor>();
                editor.SetRoadMode((int)editor.RoadMode);
            }
            int expected = roads ? 6 : lake ? 35 : 20;
            if (!grid.Search.GoalReached || Cell(7, 4).Distance != expected)
                throw new InvalidOperationException("The path capture must reach its destination with cost " + expected + ".");
            Debug.Log("Hex Map 16 " + shot + " target cost " + Cell(7, 4).Distance);
            FrameSearchCapture(grid.gameObject, (Cell(3, 4).Position + Cell(7, 4).Position) * 0.5f, controls,
                close: shot == "comparison");
        }

        static void FrameSearchCapture(GameObject root, Vector3 center, bool controls, bool close = false)
        {
            if (controls) FrameGameplay(root, center, 76);
            else FrameTerrain(root, new Bounds(center, close ? new Vector3(116, 12, 82) : new Vector3(174, 12, 136)),
                false, 76, yaw: 0);
            root.GetComponentInChildren<Light>().intensity = 0.65f;
            foreach (var renderer in root.GetComponentsInChildren<MeshRenderer>())
                if (renderer.sharedMaterial != null && renderer.sharedMaterial.HasProperty("_MinIllumination"))
                    renderer.sharedMaterial.SetFloat("_MinIllumination", 0.45f);
        }
    }
}
