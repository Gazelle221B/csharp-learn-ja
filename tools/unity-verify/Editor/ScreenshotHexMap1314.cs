using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using M = CSharpLearn.HexMap.ManagingMaps;
using N = CSharpLearn.HexMap.TerrainTextures;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        static Texture2D captureNoise;

        static IEnumerable<Screenshot> PlanManagingMapsAndTextures()
        {
            foreach (string view in new[] { "overview", "detail", "comparison", "gameplay" })
            {
                string shot = view;
                yield return ManagedMapShot("13-managing-maps", shot, () => ManagingMapsSample(shot));
                yield return ManagedMapShot("14-terrain-textures", shot, () => TerrainTexturesSample(shot));
            }
        }

        static Screenshot ManagedMapShot(string slug, string name, Action build)
        {
            return new Screenshot(
                "hex-map/" + slug + "/" + name, "GameView", 1040, 840,
                () => new GameObject("Hex Map capture"), play: true, playFrames: 4,
                beforePlayFrame: frame =>
                {
                    if (frame != 0) return;
                    build();
                },
                restoreWindow: () =>
                {
                    if (captureNoise != null) UnityEngine.Object.DestroyImmediate(captureNoise);
                    captureNoise = null;
                });
        }

        static Texture2D MutedCaptureNoise(string resource)
        {
            Texture2D source = Resources.Load<Texture2D>(resource);
            captureNoise = new Texture2D(source.width, source.height, TextureFormat.RGBA32, false, true);
            captureNoise.wrapMode = TextureWrapMode.Repeat;
            captureNoise.filterMode = FilterMode.Bilinear;
            Color[] pixels = source.GetPixels();
            Color center = new Color(0.5f, 0.5f, 0.5f, 0.5f);
            // Gentle deviations keep the terrace profiles readable at the article's image size.
            for (int i = 0; i < pixels.Length; i++) pixels[i] = Color.Lerp(center, pixels[i], 0.4f);
            captureNoise.SetPixels(pixels);
            captureNoise.Apply();
            return captureNoise;
        }

        static void ManagingMapsSample(string shot)
        {
            bool controls = shot != "overview";
            bool medium = shot == "overview";
            var grid = M.HexMapScene.Build(medium ? 8 : 4, medium ? 6 : 3, false, controls,
                noiseTexture: MutedCaptureNoise("HexMapManagingMapsNoise"));
            int offsetX = medium ? 10 : 0, offsetZ = medium ? 8 : 0;
            M.HexCell Cell(int column, int row) => grid.Cells[column + offsetX + (row + offsetZ) * grid.Width];
            for (int row = 0; row < grid.Height; row++)
            for (int column = 0; column < grid.Width; column++)
            {
                var cell = grid.Cells[column + row * grid.Width];
                float frequency = medium ? 0.5f : 1f;
                cell.Elevation = Mathf.Clamp(Mathf.RoundToInt(2.5f + 1.8f * Mathf.Sin(column * 0.39f * frequency)
                    + 1.1f * Mathf.Cos(row * 0.51f * frequency)), 0, 6);
                cell.TerrainTypeIndex = cell.Elevation <= 1 ? 2 : cell.Elevation <= 3 ? 1 : cell.Elevation <= 4 ? 0 : 3;
            }
            for (int row = 4; row <= 7; row++)
            for (int column = 6; column <= 9; column++)
            {
                Cell(column, row).Elevation = 2;
                Cell(column, row).TerrainTypeIndex = 0;
                Cell(column, row).Walled = true;
            }
            Cell(7, 6).SpecialIndex = 1;
            Cell(11, 5).PlantLevel = 3;
            grid.Refresh();
            if (medium)
            {
                string path = Path.Combine(Path.GetTempPath(), "hex-map-medium-capture-" + Guid.NewGuid().ToString("N") + ".map");
                try
                {
                    M.HexMapFile.Save(grid, path);
                    grid.CreateMap(20, 15);
                    M.HexMapFile.Load(grid, path);
                }
                finally
                {
                    if (File.Exists(path)) File.Delete(path);
                }
            }
            if (controls)
            {
                var editor = grid.GetComponent<M.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
                FrameGameplay(grid.gameObject, Cell(8, 6).Position + Vector3.up * 3, 92);
                if (shot == "detail") editor.Menu.OpenNew();
                else
                {
                    string directory = Path.Combine(Path.GetTempPath(), "hex-map-library-capture-" + Guid.NewGuid().ToString("N"));
                    try
                    {
                        editor.Menu.DirectoryPath = directory;
                        editor.Menu.SelectMap("Castle valley");
                        editor.Menu.SaveSelected();
                        Cell(7, 6).SpecialIndex = 2;
                        editor.Menu.SelectMap("River hills");
                        editor.Menu.SaveSelected();
                        Cell(7, 6).SpecialIndex = 1;
                        grid.Refresh();
                        if (shot == "comparison")
                        {
                            editor.Menu.SelectMap("Castle valley");
                            editor.Menu.Open(false);
                        }
                        else editor.SaveMap(editor.Menu.GetPath("Castle valley"));
                    }
                    finally
                    {
                        if (Directory.Exists(directory))
                        {
                            foreach (string file in Directory.GetFiles(directory)) File.Delete(file);
                            Directory.Delete(directory);
                        }
                    }
                }
            }
            else
            {
                FrameTerrain(grid.gameObject,
                    new Bounds(Cell(9, 7).Position, new Vector3(679, 29, 454)), false, 62, yaw: -15);
                // An orthographic camera still needs every corner to lie in front of its near plane.
                var camera = grid.GetComponentInChildren<Camera>();
                camera.transform.position -= camera.transform.forward * 450;
            }
            LightFeatures(grid.gameObject);
            grid.GetComponentInChildren<Light>().intensity = 0.65f;
            foreach (var chunk in grid.Chunks)
                chunk.Terrain.GetComponent<MeshRenderer>().sharedMaterial.SetFloat("_MinIllumination", 0.45f);
        }

        static void TerrainTexturesSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = N.HexMapScene.Build(3, 2, false, controls,
                noiseTexture: MutedCaptureNoise("HexMapTerrainTexturesNoise"));
            N.HexCell Cell(int column, int row) => grid.Cells[column + row * grid.Width];
            for (int row = 0; row < grid.Height; row++)
            for (int column = 0; column < grid.Width; column++)
            {
                var cell = Cell(column, row);
                cell.Elevation = 2;
                cell.TerrainTypeIndex = column < 5 ? 0 : row < 5 ? 2 : 4;
                if (shot is "overview" or "gameplay")
                {
                    cell.Elevation = column > 9 ? 3 + (column - 10) / 2 : 2;
                    cell.TerrainTypeIndex = column > 9 ? 3 : column < 4 ? 0 : row < 5 ? 1 : 4;
                }
            }
            if (shot is "overview" or "gameplay")
            {
                for (int column = 2; column <= 8; column++)
                    Cell(column, 3).SetOutgoingRiver(N.HexDirection.E);
                for (int column = 3; column <= 8; column++)
                    Cell(column, 5).AddRoad(N.HexDirection.E);
                Cell(6, 7).UrbanLevel = 3;
                Cell(6, 7).Walled = true;
            }
            grid.Refresh();
            if (shot == "comparison")
                foreach (var chunk in grid.Chunks)
                    chunk.Terrain.GetComponent<MeshRenderer>().material.SetFloat("_ShowWeights", 1);
            if (controls)
            {
                var editor = grid.GetComponent<N.HexMapEditor>();
                editor.ApplyColor = false;
                editor.ApplyElevation = false;
                FrameGameplay(grid.gameObject, Cell(7, 5).Position + Vector3.up * 3, 86);
            }
            else if (shot == "overview")
                FrameTerrain(grid.gameObject,
                    new Bounds(Cell(7, 5).Position, new Vector3(252, 25, 154)), false, 58, yaw: -25);
            else
                FrameTerrain(grid.gameObject,
                    new Bounds((Cell(4, 5).Position + Cell(5, 4).Position + Cell(5, 5).Position) / 3,
                        new Vector3(52, 12, 48)),
                    false, 80, yaw: 0);
            LightFeatures(grid.gameObject);
            grid.GetComponentInChildren<Light>().intensity = 0.65f;
            foreach (var chunk in grid.Chunks)
                chunk.Terrain.GetComponent<MeshRenderer>().sharedMaterial.SetFloat("_MinIllumination", 0.45f);
        }
    }
}
