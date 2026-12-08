using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using MS01 = CSharpLearn.MarchingSquares.PartitioningSpace;
using MS02 = CSharpLearn.MarchingSquares.SharingAndCrossing;
using MS03 = CSharpLearn.MarchingSquares.StayingSharp;
using MS04 = CSharpLearn.MarchingSquares.ErectingWalls;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static partial class ScreenshotMarchingSquares
    {
        private static readonly Color Blue = new Color32(86, 188, 255, 255);
        private static readonly Color Teal = new Color32(56, 198, 190, 255);
        private static readonly Color Orange = new Color32(255, 174, 80, 255);
        private static readonly Color Green = new Color32(88, 232, 173, 255);
        private static readonly Color Slate = new Color32(88, 105, 130, 255);
        private static readonly Color Wire = new Color32(18, 30, 44, 255);
        private const float LabelScale = 0.35f;

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-partitioning-space/voxel-chunks", VoxelChunks);
            yield return Shot("01-partitioning-space/sixteen-cases", SixteenCases);
            yield return Shot("01-partitioning-space/stencils", StencilsComparison);
            yield return Shot("01-partitioning-space/gameplay", Lesson01Gameplay);
            yield return Shot("02-sharing-and-crossing/vertex-cache", VertexCache);
            yield return Shot("02-sharing-and-crossing/exact-crossings", ExactCrossings);
            yield return Shot("02-sharing-and-crossing/chunk-seam", ChunkSeam);
            yield return Shot("02-sharing-and-crossing/gameplay", Lesson02Gameplay);
            yield return Shot("03-staying-sharp/hermite-normals", HermiteNormals);
            yield return Shot("03-staying-sharp/sharp-corners", SharpCorners);
            yield return Shot("03-staying-sharp/ambiguous-cases", AmbiguousCases);
            yield return Shot("03-staying-sharp/gameplay", Lesson03Gameplay);
            yield return Shot("04-erecting-walls/surface-wall-split", SurfaceWallSplit);
            yield return Shot("04-erecting-walls/extruded-walls", ExtrudedWalls);
            yield return Shot("04-erecting-walls/wall-lighting", WallLighting);
            yield return Shot("04-erecting-walls/gameplay", Lesson04Gameplay);
            yield return Shot("05-being-colorful/multi-fill-renderers", MultiFillRenderers);
            yield return Shot("05-being-colorful/three-and-four-states", ThreeAndFourStates);
            yield return Shot("05-being-colorful/parallel-circles", ParallelCircles);
            yield return Shot("05-being-colorful/gameplay", Lesson05Gameplay);
        }

        private static Screenshot Shot(string name, Action build) =>
            new Screenshot("marching-squares/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 5, beforePlayFrame: frame =>
                {
                    if (frame == 0) build();
                });

        private static Camera SetupCamera(Vector3 center, float orthoSize)
        {
            var camObj = new GameObject("Screenshot Camera", typeof(Camera));
            camObj.tag = "MainCamera";
            var cam = camObj.GetComponent<Camera>();
            cam.transform.SetPositionAndRotation(new Vector3(center.x, center.y, -10f), Quaternion.identity);
            cam.orthographic = true;
            cam.orthographicSize = orthoSize;
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObj = new GameObject("Screenshot Light", typeof(Light));
            var light = lightObj.GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.3f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.Euler(20f, -20f, 0f);
            return cam;
        }

        private static void VoxelChunks()
        {
            var scene = MS01.MarchingSquares01Scene.Create(2f, 6, 2, false);
            scene.Map.enabled = false;
            var cam = scene.ViewCamera;
            Frame(cam, new Vector3(0f, 0.04f, -10f), new Vector3(0f, 0.04f, 0f), 1.48f);

            var circle = new MS01.VoxelStencilCircle();
            circle.Initialize(true, 3);
            scene.Map.EditVoxels(new Vector3(-0.18f, 0.14f, 0f), circle);

            var square = new MS01.VoxelStencil();
            square.Initialize(true, 1);
            scene.Map.EditVoxels(new Vector3(0.45f, -0.35f, 0f), square);

            // Chunk boundaries in front of the mesh
            float z = -0.05f;
            Line(new Vector3(-1f, -1f, z), new Vector3(1f, -1f, z), Orange, 0.018f);
            Line(new Vector3(1f, -1f, z), new Vector3(1f, 1f, z), Orange, 0.018f);
            Line(new Vector3(1f, 1f, z), new Vector3(-1f, 1f, z), Orange, 0.018f);
            Line(new Vector3(-1f, 1f, z), new Vector3(-1f, -1f, z), Orange, 0.018f);
            Line(new Vector3(0f, -1f, z), new Vector3(0f, 1f, z), Orange, 0.022f);
            Line(new Vector3(-1f, 0f, z), new Vector3(1f, 0f, z), Orange, 0.022f);

            foreach (var chunk in scene.Map.Chunks)
            {
                Edges(chunk.Mesh, chunk.transform.position, Wire, 0.008f, -0.025f);
            }

            Label(new Vector3(-0.54f, -0.84f, -0.15f), "Chunk (0,0)", cam, 0.055f);
            Label(new Vector3(0.54f, -0.84f, -0.15f), "Chunk (1,0)", cam, 0.055f);
            Label(new Vector3(-0.54f, 0.84f, -0.15f), "Chunk (0,1)", cam, 0.055f);
            Label(new Vector3(0.54f, 0.84f, -0.15f), "Chunk (1,1)", cam, 0.055f);

            Caption("VOXEL CHUNKS  |  2 x 2 CHUNKS (6 x 6 VOXELS EACH)",
                "Orange: chunk boundaries    |    Gap cells bridge x, y, and xy neighbors");
            Footer("Filled voxels (cyan) triangulate seamlessly across chunk seams.");
        }

        private static void SixteenCases()
        {
            var cam = SetupCamera(new Vector3(0f, 0.05f, 0f), 3.15f);
            var surfaceMat = Lit(Blue);
            const float spacingX = 1.25f;
            const float spacingY = 1.15f;
            const float gridSize = 0.62f;

            for (int cellType = 0; cellType < 16; cellType++)
            {
                int col = cellType % 4;
                int row = 3 - (cellType / 4);
                float cx = (col - 1.5f) * spacingX;
                float cy = (row - 1.5f) * spacingY - 0.04f;

                // Each 2x2 VoxelGrid has 1 cell spanning [0.25*gridSize .. 0.75*gridSize]
                // Make cell width = gridSize by using gridSize * 2 for the 2x2 VoxelGrid
                float fullSize = gridSize * 2f;
                var cellObj = new GameObject($"Case {cellType}");
                var grid = cellObj.AddComponent<MS01.VoxelGrid>();
                grid.showVoxelMarkers = false;
                grid.Initialize(2, fullSize, surfaceMat);

                // Cell corners are at local (0.25*fullSize, 0.25*fullSize) .. (0.75*fullSize, 0.75*fullSize)
                // Center the cell at (cx, cy)
                cellObj.transform.position = new Vector3(cx - fullSize * 0.5f, cy - fullSize * 0.5f, 0f);

                bool a = (cellType & 1) != 0;
                bool b = (cellType & 2) != 0;
                bool c = (cellType & 4) != 0;
                bool d = (cellType & 8) != 0;
                grid.SetVoxelState(0, 0, a);
                grid.SetVoxelState(1, 0, b);
                grid.SetVoxelState(0, 1, c);
                grid.SetVoxelState(1, 1, d);
                grid.Refresh();

                float half = gridSize * 0.5f;
                var pA = new Vector3(cx - half, cy - half, -0.04f);
                var pB = new Vector3(cx + half, cy - half, -0.04f);
                var pC = new Vector3(cx - half, cy + half, -0.04f);
                var pD = new Vector3(cx + half, cy + half, -0.04f);

                // Cell frame outline
                Line(pA, pB, Slate, 0.014f);
                Line(pB, pD, Slate, 0.014f);
                Line(pD, pC, Slate, 0.014f);
                Line(pC, pA, Slate, 0.014f);

                // Mesh triangle edges
                Edges(grid.Mesh, cellObj.transform.position, Wire, 0.014f, -0.03f);

                // Corner state dots
                Dot(pA + Vector3.back * 0.02f, 0.048f, a ? Orange : Slate);
                Dot(pB + Vector3.back * 0.02f, 0.048f, b ? Orange : Slate);
                Dot(pC + Vector3.back * 0.02f, 0.048f, c ? Orange : Slate);
                Dot(pD + Vector3.back * 0.02f, 0.048f, d ? Orange : Slate);

                // Crisp label placed below the cell in front of all geometry
                Label(new Vector3(cx, cy - half - 0.17f, -0.18f), cellType.ToString(), cam, 0.19f);
            }

            Caption("MARCHING SQUARES  |  ALL 16 CELL CASES (0 - 15)",
                "cellType = a*1 | b*2 | c*4 | d*8    |    Orange corner: filled (state = true)");
            Footer("Every case generates clockwise -Z front-facing triangles using fixed edge midpoints.");
        }

        private static void StencilsComparison()
        {
            var cam = SetupCamera(new Vector3(0f, 0.02f, 0f), 1.55f);
            var matSquare = Lit(Blue);
            var matCircle = Lit(Teal);

            var leftObj = new GameObject("Square Stencil Grid");
            leftObj.transform.position = new Vector3(-1.55f, -0.65f, 0f);
            var leftGrid = leftObj.AddComponent<MS01.VoxelGrid>();
            leftGrid.showVoxelMarkers = false;
            leftGrid.Initialize(10, 1.35f, matSquare);

            var sqFill = new MS01.VoxelStencil();
            sqFill.Initialize(true, 3);
            sqFill.SetCenter(5, 5);
            leftGrid.Apply(sqFill);
            var sqHole = new MS01.VoxelStencil();
            sqHole.Initialize(false, 1);
            sqHole.SetCenter(5, 5);
            leftGrid.Apply(sqHole);
            Edges(leftGrid.Mesh, leftObj.transform.position, Wire, 0.01f, -0.025f);
            DrawGridDots(leftGrid, leftObj.transform.position);

            var rightObj = new GameObject("Circle Stencil Grid");
            rightObj.transform.position = new Vector3(0.20f, -0.65f, 0f);
            var rightGrid = rightObj.AddComponent<MS01.VoxelGrid>();
            rightGrid.showVoxelMarkers = false;
            rightGrid.Initialize(10, 1.35f, matCircle);

            var ciFill = new MS01.VoxelStencilCircle();
            ciFill.Initialize(true, 3);
            ciFill.SetCenter(5, 5);
            rightGrid.Apply(ciFill);
            var ciHole = new MS01.VoxelStencilCircle();
            ciHole.Initialize(false, 1);
            ciHole.SetCenter(5, 5);
            rightGrid.Apply(ciHole);
            Edges(rightGrid.Mesh, rightObj.transform.position, Wire, 0.01f, -0.025f);
            DrawGridDots(rightGrid, rightObj.transform.position);

            Label(new Vector3(-0.875f, 0.84f, -0.15f), "Square Stencil (r = 3)", cam, 0.055f);
            Label(new Vector3(0.875f, 0.84f, -0.15f), "Circle Stencil (r = 3)", cam, 0.055f);

            Caption("SQUARE VS CIRCLE STENCIL  |  FILL & ERASE",
                "Left: axis-aligned box brush    |    Right: x*x + y*y <= r*r circle brush");
            Footer("Fixed edge midpoints turn curved stencils into 45-degree chamfered outlines.");
        }

        private static void Lesson01Gameplay()
        {
            var scene = MS01.MarchingSquares01Scene.Create(2f, 10, 2, false);
            scene.Map.enabled = false;
            var cam = scene.ViewCamera;
            Frame(cam, new Vector3(0f, 0.03f, -10f), new Vector3(0f, 0.03f, 0f), 1.48f);

            var c1 = new MS01.VoxelStencilCircle();
            c1.Initialize(true, 5);
            scene.Map.EditVoxels(new Vector3(-0.22f, 0.14f, 0f), c1);

            var c2 = new MS01.VoxelStencilCircle();
            c2.Initialize(true, 4);
            scene.Map.EditVoxels(new Vector3(0.36f, -0.22f, 0f), c2);

            var sq = new MS01.VoxelStencil();
            sq.Initialize(true, 2);
            scene.Map.EditVoxels(new Vector3(0.42f, 0.42f, 0f), sq);

            var hole = new MS01.VoxelStencilCircle();
            hole.Initialize(false, 2);
            scene.Map.EditVoxels(new Vector3(-0.24f, 0.14f, 0f), hole);

            foreach (var chunk in scene.Map.Chunks)
            {
                Edges(chunk.Mesh, chunk.transform.position, Wire, 0.006f, -0.02f);
            }

            Caption("MARCHING SQUARES 01  |  PARTITIONING SPACE",
                $"2 x 2 chunks (10 x 10 each)    |    {scene.Map.TotalVertexCount()} vertices    |    {scene.Map.TotalTriangleCount()} triangles");
            Footer("Click and drag with Input System 1.20.1 Mouse.current to sculpt the voxel map.");
        }

        private static void VertexCache()
        {
            var cam = SetupCamera(new Vector3(0f, 0.02f, 0f), 1.45f);
            var gridObj = new GameObject("Vertex Cache Grid");
            gridObj.transform.position = new Vector3(-0.9f, -0.9f, 0f);
            var grid = gridObj.AddComponent<MS02.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(6, 1.8f, Lit(Teal));

            var circle = new MS02.VoxelStencilCircle();
            circle.Initialize(true, 0.68f);
            circle.SetCenter(0.92f, 0.88f);
            grid.Apply(circle);

            var hole = new MS02.VoxelStencilCircle();
            hole.Initialize(false, 0.24f);
            hole.SetCenter(0.88f, 0.90f);
            grid.Apply(hole);

            var mesh = grid.Mesh;
            Edges(mesh, gridObj.transform.position, Wire, 0.012f, -0.025f);

            // Highlight one sliding rowCacheMin / rowCacheMax pair (rows y=2 and y=3)
            float yMinRow = gridObj.transform.position.y + 2.5f * grid.VoxelSize;
            float yMaxRow = gridObj.transform.position.y + 3.5f * grid.VoxelSize;
            Line(new Vector3(-0.98f, yMinRow, -0.035f), new Vector3(0.98f, yMinRow, -0.035f), Green, 0.016f);
            Line(new Vector3(-0.98f, yMaxRow, -0.035f), new Vector3(0.98f, yMaxRow, -0.035f), Blue, 0.016f);

            Label(new Vector3(-1.26f, yMinRow, -0.15f), "rowCacheMin", cam, 0.052f);
            Label(new Vector3(-1.26f, yMaxRow, -0.15f), "rowCacheMax", cam, 0.052f);

            // Draw a bright dot at every unique shared vertex
            foreach (var v in mesh.vertices)
            {
                Dot(gridObj.transform.position + v + Vector3.back * 0.05f, 0.032f, Orange);
            }

            int sharedVerts = mesh.vertexCount;
            int triCount = mesh.triangles.Length / 3;
            Caption("1D LINEAR VERTEX CACHE  |  SHARED VERTICES",
                $"{sharedVerts} shared vertices for {triCount} triangles (unshared: {triCount * 3} indices)");
            Footer("Orange dots: reused vertices    |    Green/Blue rows: sliding rowCacheMin & rowCacheMax");
        }

        private static void ExactCrossings()
        {
            var cam = SetupCamera(new Vector3(0f, 0.02f, 0f), 1.55f);

            // Left: Lesson 01 fixed midpoints
            var leftObj = new GameObject("Midpoint Circle");
            leftObj.transform.position = new Vector3(-1.55f, -0.65f, 0f);
            var leftGrid = leftObj.AddComponent<MS01.VoxelGrid>();
            leftGrid.showVoxelMarkers = false;
            leftGrid.Initialize(8, 1.35f, Lit(Blue));
            var c1 = new MS01.VoxelStencilCircle();
            c1.Initialize(true, 3);
            c1.SetCenter(4, 4);
            leftGrid.Apply(c1);
            Edges(leftGrid.Mesh, leftObj.transform.position, Wire, 0.01f, -0.025f);
            DrawGridDots(leftGrid, leftObj.transform.position);

            // Right: Lesson 02 exact edge crossings
            var rightObj = new GameObject("Exact Crossing Circle");
            rightObj.transform.position = new Vector3(0.20f, -0.65f, 0f);
            var rightGrid = rightObj.AddComponent<MS02.VoxelGrid>();
            rightGrid.showVoxelMarkers = false;
            rightGrid.Initialize(8, 1.35f, Lit(Teal));
            var c2 = new MS02.VoxelStencilCircle();
            float voxelSize = rightGrid.VoxelSize;
            c2.Initialize(true, 3.15f * voxelSize);
            c2.SetCenter(4.25f * voxelSize, 4.15f * voxelSize);
            rightGrid.Apply(c2);
            Edges(rightGrid.Mesh, rightObj.transform.position, Wire, 0.01f, -0.025f);

            // Draw voxel states + exact orange crossing dots on the right grid
            foreach (var v in rightGrid.Voxels)
            {
                Dot(rightObj.transform.position + new Vector3(v.position.x, v.position.y, -0.03f),
                    0.022f, v.state ? Blue : Slate);
                if (v.xEdge != float.MinValue)
                {
                    Dot(rightObj.transform.position + new Vector3(v.xEdge, v.position.y, -0.06f), 0.032f, Orange);
                }
                if (v.yEdge != float.MinValue)
                {
                    Dot(rightObj.transform.position + new Vector3(v.position.x, v.yEdge, -0.06f), 0.032f, Orange);
                }
            }

            Label(new Vector3(-0.875f, 0.84f, -0.15f), "Lesson 01: Fixed Midpoints", cam, 0.050f);
            Label(new Vector3(0.875f, 0.84f, -0.15f), "Lesson 02: Exact Crossings", cam, 0.050f);

            Caption("FIXED MIDPOINTS VS EXACT EDGE CROSSINGS",
                "x = centerX +/- sqrt(r^2 - dy^2)    |    y = centerY +/- sqrt(r^2 - dx^2)");
            Footer("Orange dots sit directly on the circle boundary instead of grid midpoints.");
        }

        private static void ChunkSeam()
        {
            var scene = MS02.MarchingSquares02Scene.Create(2f, 8, 2, false);
            scene.Map.enabled = false;
            scene.Map.SetVoxelMarkersVisible(false);
            var cam = scene.ViewCamera;
            Frame(cam, new Vector3(0f, 0.02f, -10f), new Vector3(0f, 0.02f, 0f), 0.92f);

            var circle = new MS02.VoxelStencilCircle();
            circle.Initialize(true, 0.52f);
            scene.Map.EditVoxels(new Vector3(0.03f, -0.02f, 0f), circle);

            var hole = new MS02.VoxelStencilCircle();
            hole.Initialize(false, 0.21f);
            scene.Map.EditVoxels(new Vector3(-0.04f, 0.05f, 0f), hole);

            // Seam lines at x = 0 and y = 0
            Line(new Vector3(0f, -0.68f, -0.04f), new Vector3(0f, 0.65f, -0.04f), Orange, 0.014f);
            Line(new Vector3(-0.92f, 0f, -0.04f), new Vector3(0.92f, 0f, -0.04f), Orange, 0.014f);

            foreach (var chunk in scene.Map.Chunks)
            {
                Edges(chunk.Mesh, chunk.transform.position, Wire, 0.008f, -0.02f);
                foreach (var v in chunk.Voxels)
                {
                    if (v.xEdge != float.MinValue)
                    {
                        var world = chunk.transform.position + new Vector3(v.xEdge, v.position.y, -0.06f);
                        bool nearSeam = Mathf.Abs(world.x) < 0.14f || Mathf.Abs(world.y) < 0.14f;
                        Dot(world, nearSeam ? 0.024f : 0.016f, nearSeam ? Green : Blue);
                    }
                    if (v.yEdge != float.MinValue)
                    {
                        var world = chunk.transform.position + new Vector3(v.position.x, v.yEdge, -0.06f);
                        bool nearSeam = Mathf.Abs(world.x) < 0.14f || Mathf.Abs(world.y) < 0.14f;
                        Dot(world, nearSeam ? 0.024f : 0.016f, nearSeam ? Green : Blue);
                    }
                }
            }

            Label(new Vector3(0.62f, 0.54f, -0.15f), "Chunk (1,1)", cam, 0.036f);
            Label(new Vector3(-0.62f, -0.54f, -0.15f), "Chunk (0,0)", cam, 0.036f);

            Caption("SEAMLESS CHUNK BOUNDARIES  |  EXACT CROSSINGS",
                "Become*DummyOf shifts neighbor coordinates and edge crossings by chunkSize");
            Footer("Orange: chunk seams    |    Green dots: exact crossings bridging the chunk gaps");
        }

        private static void Lesson02Gameplay()
        {
            var scene = MS02.MarchingSquares02Scene.Create(2f, 10, 2, false);
            scene.Map.enabled = false;
            var cam = scene.ViewCamera;
            Frame(cam, new Vector3(0f, 0.03f, -10f), new Vector3(0f, 0.03f, 0f), 1.48f);

            var c1 = new MS02.VoxelStencilCircle();
            c1.Initialize(true, 0.68f);
            scene.Map.EditVoxels(new Vector3(-0.18f, 0.10f, 0f), c1);

            var c2 = new MS02.VoxelStencilCircle();
            c2.Initialize(true, 0.44f);
            scene.Map.EditVoxels(new Vector3(0.40f, -0.24f, 0f), c2);

            var sq = new MS02.VoxelStencil();
            sq.Initialize(true, 0.24f);
            scene.Map.EditVoxels(new Vector3(0.46f, 0.44f, 0f), sq);

            var hole1 = new MS02.VoxelStencilCircle();
            hole1.Initialize(false, 0.27f);
            scene.Map.EditVoxels(new Vector3(-0.22f, 0.12f, 0f), hole1);

            var hole2 = new MS02.VoxelStencilCircle();
            hole2.Initialize(false, 0.15f);
            scene.Map.EditVoxels(new Vector3(0.40f, -0.24f, 0f), hole2);

            foreach (var chunk in scene.Map.Chunks)
            {
                Edges(chunk.Mesh, chunk.transform.position, Wire, 0.005f, -0.02f);
            }

            Caption("MARCHING SQUARES 02  |  VERTEX CACHE + EXACT CROSSINGS",
                $"2 x 2 chunks (10 x 10 each)    |    {scene.Map.TotalVertexCount()} shared vertices    |    {scene.Map.TotalTriangleCount()} triangles");
            Footer("Smooth circular curves and cutouts share vertices across cells and chunk seams.");
        }

        private static void DrawGridDots(MS01.VoxelGrid grid, Vector3 origin)
        {
            foreach (var v in grid.Voxels)
            {
                Dot(origin + new Vector3(v.position.x, v.position.y, -0.04f),
                    0.020f, v.state ? Orange : Slate);
            }
        }

        private static void Frame(Camera camera, Vector3 position, Vector3 target, float size)
        {
            camera.transform.SetPositionAndRotation(position, Quaternion.LookRotation(target - position));
            camera.orthographic = true;
            camera.orthographicSize = size;
            camera.backgroundColor = new Color32(26, 36, 51, 255);
            camera.clearFlags = CameraClearFlags.SolidColor;
        }

        private static Material Lit(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0.25f);
            return material;
        }

        private static Material Unlit(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            return material;
        }

        private static void Dot(Vector3 point, float radius, Color color)
        {
            var sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            Object.Destroy(sphere.GetComponent<Collider>());
            sphere.name = "Marker Dot";
            sphere.transform.position = point;
            sphere.transform.localScale = Vector3.one * (radius * 2f);
            sphere.GetComponent<Renderer>().sharedMaterial = Unlit(color);
        }

        private static void Line(Vector3 start, Vector3 end, Color color, float width)
        {
            var line = new GameObject("Annotation Line").AddComponent<LineRenderer>();
            line.sharedMaterial = Unlit(color);
            line.positionCount = 2;
            line.SetPositions(new[] { start, end });
            line.widthMultiplier = width;
            line.numCapVertices = 3;
        }

        private static void Edges(Mesh mesh, Vector3 offset, Color color, float width, float zOffset)
        {
            var vertices = mesh.vertices;
            var indices = mesh.triangles;
            var seen = new HashSet<(int, int)>();
            for (int i = 0; i < indices.Length; i += 3)
            for (int edge = 0; edge < 3; edge++)
            {
                int a = indices[i + edge], b = indices[i + (edge + 1) % 3];
                if (!seen.Add((Math.Min(a, b), Math.Max(a, b)))) continue;
                var p0 = offset + vertices[a] + new Vector3(0f, 0f, zOffset);
                var p1 = offset + vertices[b] + new Vector3(0f, 0f, zOffset);
                Line(p0, p1, color, width);
            }
        }

        private static void Label(Vector3 point, string value, Camera camera, float size)
        {
            float characterSize = size * LabelScale;
            var text = new GameObject("Label").AddComponent<TextMesh>();
            text.transform.SetPositionAndRotation(point, camera.transform.rotation);
            text.text = value;
            text.fontSize = 48;
            text.characterSize = characterSize;
            text.anchor = TextAnchor.MiddleCenter;
            text.color = Color.white;
            var background = GameObject.CreatePrimitive(PrimitiveType.Quad);
            background.name = "Label background";
            Object.Destroy(background.GetComponent<Collider>());
            background.transform.SetParent(text.transform, false);
            background.transform.localPosition = new Vector3(0f, 0f, 0.03f);
            background.transform.localScale = new Vector3(
                value.Length * characterSize * 2.5f + characterSize * 2.4f,
                characterSize * 4.8f + 0.02f, 1f);
            background.GetComponent<Renderer>().sharedMaterial = Unlit(new Color32(18, 26, 38, 255));
        }

        private static void Caption(string title, string detail)
        {
            var canvas = new GameObject("Marching Squares caption", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var item = new GameObject("Caption", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(canvas.transform, false);
            var rect = item.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0, 1);
            rect.anchorMax = Vector2.one;
            rect.pivot = new Vector2(0.5f, 1);
            rect.anchoredPosition = new Vector2(0, -22);
            rect.sizeDelta = new Vector2(-40, 100);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 22;
            text.lineSpacing = 1.35f;
            text.alignment = TextAnchor.UpperCenter;
            text.color = Color.white;
            text.text = title + "\n" + detail;
        }

        private static void Footer(string value)
        {
            var canvas = new GameObject("Marching Squares footer", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var item = new GameObject("Footer", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(canvas.transform, false);
            var rect = item.GetComponent<RectTransform>();
            rect.anchorMin = Vector2.zero;
            rect.anchorMax = Vector2.right;
            rect.pivot = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(0, 22);
            rect.sizeDelta = new Vector2(-64, 54);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 20;
            text.alignment = TextAnchor.LowerCenter;
            text.color = Color.white;
            text.text = value;
        }
    }
}
