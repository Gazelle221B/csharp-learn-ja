using System.Collections.Generic;
using TMPro;
using UnityEngine;
using A = CSharpLearn.HexMap.CreatingAHexagonalGrid;
using B = CSharpLearn.HexMap.BlendingCellColors;
using C = CSharpLearn.HexMap.ElevationAndTerraces;
using D = CSharpLearn.HexMap.Irregularity;
using E = CSharpLearn.HexMap.LargerMaps;
using F = CSharpLearn.HexMap.Rivers;

namespace UnityVerify
{
    internal static partial class ScreenshotHexMap
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-creating-a-hexagonal-grid", "gameplay", () =>
            {
                var grid = A.HexMapScene.Build(6, 6, false, true);
                A.HexMapScene.SetDemoColors(grid);
            });
            yield return Shot("01-creating-a-hexagonal-grid", "coordinates", () =>
            {
                var grid = A.HexMapScene.Build(4, 3, true, false);
                Color[] colors = { new(0.48f, 0.55f, 0.64f), new(0.73f, 0.62f, 0.46f), Color.white };
                for (int row = 0; row < grid.Height; row++)
                {
                    for (int column = 0; column < grid.Width; column++)
                        grid.Cells[column + row * grid.Width].Color = colors[(column + (row % 2) * 2) % colors.Length];
                }
                grid.Refresh();
            });
            yield return Shot("01-creating-a-hexagonal-grid", "triangles", () =>
            {
                var grid = A.HexMapScene.Build(1, 1, false, false);
                A.HexMapScene.ShowMeshEdges(grid);
                Camera.main.orthographicSize = 14f;
            });
            yield return Shot("01-creating-a-hexagonal-grid", "editing", () =>
            {
                var grid = A.HexMapScene.Build(4, 3, true, true);
                var editor = grid.GetComponent<A.HexMapEditor>();
                editor.SelectColor(0);
                foreach (int index in new[] { 1, 5, 6, 10 })
                    grid.ColorCell(grid.transform.TransformPoint(grid.Cells[index].Position), A.HexMapEditor.Palette[editor.SelectedColor]);
            });
            yield return Shot("02-blending-cell-colors", "gameplay", () =>
            {
                var grid = B.HexMapScene.Build(6, 6, false, true);
                B.HexMapScene.SetDemoColors(grid);
            });
            yield return Shot("02-blending-cell-colors", "bridges", () =>
            {
                var grid = ColorSample();
                B.HexMapScene.ShowMeshEdges(grid);
            });
            yield return Shot("02-blending-cell-colors", "corners", () =>
            {
                var grid = B.HexMapScene.Build(2, 2, false, false);
                grid.Cells[0].Color = Color.red;
                grid.Cells[1].Color = Color.green;
                grid.Cells[2].Color = Color.blue;
                grid.Cells[3].Color = Color.blue;
                grid.Refresh();
                Camera.main.orthographicSize = 22f;
            });
            yield return Shot("02-blending-cell-colors", "solid-regions", () => ColorSample());
            yield return Shot("03-elevation-and-terraces", "gameplay", () => TerracedSample(5, 4,
                new[] { 0, 0, 1, 2, 2, 0, 1, 2, 3, 2, 0, 1, 2, 3, 2, 0, 0, 1, 1, 1 }, controls: true));
            yield return Shot("03-elevation-and-terraces", "heights", () =>
                TerracedSample(3, 2, new[] { 0, 1, 2, 0, 1, 2 }, labels: true));
            yield return Shot("03-elevation-and-terraces", "terraces", () =>
                TerracedSample(2, 1, new[] { 0, 1 }));
            yield return Shot("03-elevation-and-terraces", "cliff", () =>
                TerracedSample(2, 2, new[] { 0, 1, 3, 2 }));
            yield return Shot("04-irregularity", "gameplay", () => IrregularSample(5, 4,
                new[] { 0, 0, 1, 2, 2, 0, 1, 2, 3, 2, 0, 1, 2, 3, 2, 0, 0, 1, 1, 1 }, controls: true));
            yield return Shot("04-irregularity", "before", () =>
                IrregularSample(3, 2, new[] { 0, 1, 2, 0, 2, 3 }, regular: true));
            yield return Shot("04-irregularity", "after", () =>
                IrregularSample(3, 2, new[] { 0, 1, 2, 0, 2, 3 }));
            yield return Shot("04-irregularity", "junction", () =>
                IrregularSample(2, 2, new[] { 0, 1, 3, 2 }));
            yield return Shot("05-larger-maps", "gameplay", () => LargerSample(4, 3, "gameplay"));
            yield return Shot("05-larger-maps", "overview", () => LargerSample(4, 3, "overview"));
            yield return Shot("05-larger-maps", "detail", () => LargerSample(2, 1, "detail"));
            yield return Shot("05-larger-maps", "comparison", () => LargerSample(2, 2, "comparison"));
            yield return Shot("06-rivers", "gameplay", () => RiverSample("gameplay"));
            yield return Shot("06-rivers", "overview", () => RiverSample("overview"));
            yield return Shot("06-rivers", "detail", () => RiverSample("detail"));
            yield return Shot("06-rivers", "comparison", () => RiverSample("comparison"));
            foreach (var shot in PlanRoadsAndWater()) yield return shot;
            foreach (var shot in PlanFeaturesAndWalls()) yield return shot;
            foreach (var shot in PlanMoreFeaturesAndSaving()) yield return shot;
            foreach (var shot in PlanManagingMapsAndTextures()) yield return shot;
            foreach (var shot in PlanDistancesAndPathfinding()) yield return shot;
            foreach (var shot in PlanLimitedMovementAndUnits()) yield return shot;
            foreach (var shot in PlanAnimationAndFog()) yield return shot;
            foreach (var shot in PlanExplorationAndVision()) yield return shot;
            foreach (var shot in PlanLandAndErosion()) yield return shot;
            foreach (var shot in PlanClimateAndRivers()) yield return shot;
            foreach (var shot in PlanWrapping()) yield return shot;
        }

        private static void TerracedSample(int width, int height, int[] elevations, bool controls = false, bool labels = false)
        {
            var grid = C.HexMapScene.Build(width, height, labels, controls);
            for (int index = 0; index < grid.Cells.Length; index++)
            {
                var cell = grid.Cells[index];
                cell.Color = C.HexMapEditor.Palette[SampleColor(index, width)];
                cell.Elevation = elevations[index];
                if (!labels) continue;
                var label = cell.GetComponentInChildren<TextMeshPro>();
                label.text = elevations[index].ToString();
                label.fontSize = 54;
                label.color = cell.Color == Color.blue ? Color.white : Color.black;
            }
            grid.Refresh();
            FrameTerrain(grid.gameObject, grid.Mesh.bounds, controls);
        }

        private static void IrregularSample(int width, int height, int[] elevations, bool regular = false, bool controls = false)
        {
            Texture2D neutral = null;
            if (regular)
            {
                neutral = new Texture2D(2, 2, TextureFormat.RGBAFloat, false, true);
                var middle = new Color(0.5f, 0.5f, 0.5f, 0.5f);
                neutral.SetPixels(new[] { middle, middle, middle, middle });
                neutral.Apply();
            }
            var grid = D.HexMapScene.Build(width, height, false, controls, null, neutral);
            for (int index = 0; index < grid.Cells.Length; index++)
            {
                var cell = grid.Cells[index];
                cell.Color = D.HexMapEditor.Palette[SampleColor(index, width)];
                cell.Elevation = elevations[index];
            }
            grid.Refresh();
            // Use the same frame for both images so differences come from the terrain.
            var frame = width == 3 ? new Bounds(new Vector3(22, 4, 8), new Vector3(66, 12, 37)) : grid.Mesh.bounds;
            FrameTerrain(grid.gameObject, frame, controls);
            if (neutral != null) Object.Destroy(neutral);
        }

        private static void LargerSample(int chunksX, int chunksZ, string shot)
        {
            bool controls = shot == "gameplay";
            var grid = E.HexMapScene.Build(chunksX, chunksZ, false, controls);
            Color[] chunkColors = { new(0.80f, 0.62f, 0.24f), new(0.31f, 0.66f, 0.39f),
                new(0.23f, 0.53f, 0.75f), new(0.69f, 0.72f, 0.78f) };
            for (int row = 0; row < grid.Height; row++)
            for (int column = 0; column < grid.Width; column++)
            {
                var cell = grid.Cells[column + row * grid.Width];
                int chunkColor = (column / 5 + 2 * (row / 5)) % 4;
                if (shot == "overview")
                    cell.Color = chunkColors[chunkColor] * ((column + row) % 2 == 0 ? 1f : 0.80f);
                else if (shot == "comparison")
                    cell.Color = E.HexMapEditor.Palette[1];
                else if (controls)
                {
                    float hills = 2.5f + 2 * Mathf.Sin(column * 0.42f) + Mathf.Cos(row * 0.59f);
                    cell.Elevation = Mathf.Clamp(Mathf.RoundToInt(hills), 0, 6);
                    // A low basin cuts into the nearest hillside and exposes the cliff above it.
                    if (row < 4 && column >= 2 && column <= 8) cell.Elevation = 0;
                    int colorIndex = cell.Elevation switch { 0 => 2, 1 or 2 => 1, 3 or 4 => 0, _ => 3 };
                    cell.Color = E.HexMapEditor.Palette[colorIndex];
                }
                else
                {
                    float ridge = 1.5f + Mathf.Sin(column * 0.52f + row * 0.35f) * 1.7f;
                    cell.Elevation = Mathf.Max(0, Mathf.RoundToInt(ridge));
                    cell.Color = chunkColors[cell.Elevation];
                }
            }
            var middle = grid.Cells[grid.Width / 2 + (grid.Height / 2) * grid.Width];
            if (shot == "comparison")
            {
                // Mark the cells inside the real brush result so adjacent yellow cells can be counted.
                var brush = grid.gameObject.AddComponent<E.HexMapEditor>();
                brush.Grid = grid;
                brush.SetBrushSize(2);
                brush.ApplyElevation = false;
                brush.EditCell(middle);
                OutlineBrush(grid);
            }
            if (controls) grid.GetComponent<E.HexMapEditor>().SetBrushSize(2);
            if (shot == "detail")
            {
                middle.Color = chunkColors[0];
                middle.Elevation = 4;
            }
            grid.Refresh();
            Bounds frame = shot is "detail" or "comparison"
                ? new Bounds(middle.Position, new Vector3(shot == "detail" ? 61 : 99, 14, shot == "detail" ? 52 : 91))
                : new Bounds(new Vector3((grid.Width - 0.5f) * E.HexMetrics.InnerRadius, 5, (grid.Height - 1) * 7.5f),
                    new Vector3(grid.Width * E.HexMetrics.InnerRadius * 2 + 10, 12, grid.Height * 15 + 8));
            FrameTerrain(grid.gameObject, frame, controls, shot == "comparison" ? 83 : controls ? 49 : 61,
                controls ? 0.35f : 0);
            if (controls) grid.GetComponentInChildren<Light>().intensity = 0.70f;
        }

        private static void OutlineBrush(E.HexGrid grid)
        {
            var material = grid.GetComponentInChildren<MeshRenderer>().sharedMaterial;
            foreach (var cell in grid.Cells)
            {
                if (cell.Color != E.HexMapEditor.Palette[0]) continue;
                var outline = new GameObject("Painted cell outline", typeof(LineRenderer));
                outline.transform.SetParent(grid.transform, false);
                var line = outline.GetComponent<LineRenderer>();
                line.sharedMaterial = material;
                line.useWorldSpace = false;
                line.loop = true;
                line.widthMultiplier = 0.55f;
                line.startColor = line.endColor = new Color(0.08f, 0.12f, 0.12f);
                line.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                line.positionCount = 18;
                for (int index = 0; index < line.positionCount; index++)
                {
                    Vector3 a = E.HexMetrics.GetCorner(index / 3);
                    Vector3 b = E.HexMetrics.GetCorner(index / 3 + 1);
                    Vector3 point = cell.Position + Vector3.Lerp(a, b, (index % 3) / 3f) * E.HexMetrics.SolidFactor;
                    line.SetPosition(index, E.HexMetrics.Perturb(point) + Vector3.up * 0.48f);
                }
            }
        }

        private static void RiverSample(string shot)
        {
            bool controls = shot == "gameplay";
            var grid = F.HexMapScene.Build(2, 2, false, controls);
            for (int row = 0; row < grid.Height; row++)
            for (int column = 0; column < grid.Width; column++)
            {
                var cell = grid.Cells[column + row * grid.Width];
                cell.Elevation = shot == "comparison" ? 2 : column < 4 ? 4 : column < 6 ? 3 : 1;
                cell.Color = controls
                    ? F.HexMapEditor.Palette[column < 4 ? 0 : 1]
                    : new Color(0.65f - row * 0.019f, 0.73f, 0.43f + column * 0.018f);
            }
            var spring = grid.Cells[2 + 4 * grid.Width];
            var river = spring;
            foreach (F.HexDirection direction in new[] {
                F.HexDirection.E, F.HexDirection.E, F.HexDirection.NE, F.HexDirection.E,
                F.HexDirection.SE, F.HexDirection.E, F.HexDirection.SE,
            })
            {
                river.SetOutgoingRiver(direction);
                river = river.GetNeighbor(direction);
            }
            grid.Refresh();
            Vector3 center = (river.Position + spring.Position) * 0.5f;
            Bounds frame = shot switch
            {
                "detail" => new Bounds(grid.Cells[5 + 5 * grid.Width].Position, new Vector3(56, 18, 50)),
                "comparison" => new Bounds(center, new Vector3(132, 13, 57)),
                _ => new Bounds(new Vector3(83, 8, 67), new Vector3(180, 16, 154)),
            };
            FrameTerrain(grid.gameObject, frame, controls, shot == "detail" ? 43 : shot == "comparison" ? 84 : controls ? 54 : 65,
                controls ? 0.41f : 0);
            if (controls) grid.GetComponentInChildren<Light>().intensity = 0.70f;
        }

        private static int SampleColor(int index, int width) => (index % width + 2 * (index / width)) % 4;

        private static void FrameTerrain(GameObject root, Bounds bounds, bool controls, float pitch = 55,
            float panelFraction = 0, float yaw = -15)
        {
            var camera = root.GetComponentInChildren<Camera>();
            var rotation = Quaternion.Euler(pitch, yaw, 0);
            var inverse = Quaternion.Inverse(rotation);
            float halfWidth = 0, halfHeight = 0;
            for (int x = -1; x <= 1; x += 2)
            for (int y = -1; y <= 1; y += 2)
            for (int z = -1; z <= 1; z += 2)
            {
                Vector3 corner = inverse * Vector3.Scale(bounds.extents, new Vector3(x, y, z));
                halfWidth = Mathf.Max(halfWidth, Mathf.Abs(corner.x));
                halfHeight = Mathf.Max(halfHeight, Mathf.Abs(corner.y));
            }
            Vector3 target = bounds.center - rotation * Vector3.up * (controls ? halfHeight * 0.12f : 0f);
            float size = Mathf.Max(halfWidth / 1.2f, halfHeight) * (controls ? 1.18f : 1.08f);
            if (panelFraction > 0)
            {
                size = Mathf.Max(size, halfHeight / (0.9f - panelFraction));
                target = bounds.center - rotation * Vector3.up * (size * panelFraction);
            }
            camera.transform.SetPositionAndRotation(target - rotation * Vector3.forward * 150f, rotation);
            camera.orthographic = true;
            camera.orthographicSize = size;
            root.GetComponentInChildren<Light>().transform.rotation = Quaternion.Euler(46, -55, 0);
        }

        private static B.HexGrid ColorSample()
        {
            var grid = B.HexMapScene.Build(3, 2, false, false);
            for (int index = 0; index < grid.Cells.Length; index++)
                grid.Cells[index].Color = index % 3 == 0 ? Color.red : index % 3 == 1 ? Color.green : Color.blue;
            grid.Refresh();
            Camera.main.orthographicSize = 24f;
            return grid;
        }

        private static Screenshot Shot(string slug, string name, System.Action build) => new Screenshot(
            "hex-map/" + slug + "/" + name, "GameView", 1040, 840,
            () => new GameObject("Hex Map capture"), play: true, playFrames: 4,
            beforePlayFrame: frame =>
            {
                if (frame == 0) build();
            });
    }
}
