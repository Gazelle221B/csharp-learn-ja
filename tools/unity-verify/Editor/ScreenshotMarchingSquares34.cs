using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;
using MS02 = CSharpLearn.MarchingSquares.SharingAndCrossing;
using MS03 = CSharpLearn.MarchingSquares.StayingSharp;
using MS04 = CSharpLearn.MarchingSquares.ErectingWalls;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Lessons 03 (Staying Sharp) and 04 (Erecting Walls).
    internal static partial class ScreenshotMarchingSquares
    {
        private static readonly Color Sharp = new Color32(255, 92, 120, 255);
        private static readonly Color Pale = new Color32(170, 186, 206, 255);
        private static readonly Color SurfaceTeal = new Color(0.20f, 0.74f, 0.80f);
        private static readonly Color WallWarm = new Color(0.88f, 0.48f, 0.26f);

        // ---- Lesson 03 ----------------------------------------------------------------

        private static void HermiteNormals()
        {
            var cam = SetupCamera(new Vector3(0f, -0.02f, 0f), 1.42f);
            var origin = new Vector3(-0.98f, -1.02f, 0f);
            var gridObj = new GameObject("Hermite Grid");
            gridObj.transform.position = origin;
            var grid = gridObj.AddComponent<MS03.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(6, 1.8f, 135f, Lit(Teal));

            var square = new MS03.VoxelStencil();
            square.Initialize(true, 0.44f);
            square.SetCenter(0.62f, 0.66f);
            grid.Apply(square);
            var circle = new MS03.VoxelStencilCircle();
            circle.Initialize(true, 0.36f);
            circle.SetCenter(1.22f, 1.12f);
            grid.Apply(circle);

            Edges(grid.Mesh, origin, Wire, 0.010f, -0.025f);
            foreach (var v in grid.Voxels)
            {
                Dot(origin + new Vector3(v.position.x, v.position.y, -0.03f), 0.022f, v.state ? Blue : Slate);
            }

            // Every exact crossing stores its outward normal (green arrow).
            foreach (var v in grid.Voxels)
            {
                if (v.xEdge != float.MinValue) NormalArrow(origin + new Vector3(v.xEdge, v.position.y, 0f), v.xNormal);
                if (v.yEdge != float.MinValue) NormalArrow(origin + new Vector3(v.position.x, v.yEdge, 0f), v.yNormal);
            }

            // Highlight the square's top-left corner (case 2 cell): two tangents meet at the sharp point.
            MS03.Voxel a = grid.Voxels[3 * 6 + 0];
            MS03.Voxel b = grid.Voxels[3 * 6 + 1];
            Vector2 p1 = new Vector2(a.xEdge, a.position.y), n1 = a.xNormal;
            Vector2 p2 = new Vector2(b.position.x, b.yEdge), n2 = b.yNormal;
            Vector2 sharp = MS03.VoxelGrid.ComputeIntersection(p1, n1, p2, n2);
            Tangent(origin, p1, n1, 0.36f);
            Tangent(origin, p2, n2, 0.36f);
            Dot(origin + new Vector3(sharp.x, sharp.y, -0.08f), 0.045f, Sharp);

            Label(origin + new Vector3(sharp.x - 0.42f, sharp.y + 0.10f, -0.15f), "sharp point", cam, 0.05f);
            Label(new Vector3(1.30f, -0.40f, -0.15f), "green: normal n", cam, 0.05f);
            Label(new Vector3(-1.08f, -0.22f, -0.15f), "tangent", cam, 0.05f);

            Caption("HERMITE DATA  |  CROSSING POINT + OUTWARD NORMAL",
                "xNormal / yNormal point away from the filled area    |    tangent = line perpendicular to n");
            Footer("Two tangents meet at ComputeIntersection: the corner the grid alone could not see.");
        }

        private static void NormalArrow(Vector3 point, Vector2 normal)
        {
            var start = point + new Vector3(0f, 0f, -0.06f);
            var end = start + new Vector3(normal.x, normal.y, 0f) * 0.16f;
            Line(start, end, Green, 0.016f);
            Dot(end, 0.016f, Green);
            Dot(start, 0.026f, Orange);
        }

        private static void Tangent(Vector3 origin, Vector2 point, Vector2 normal, float length)
        {
            var direction = new Vector2(normal.y, -normal.x);
            var a = origin + (Vector3)(point - direction * length) + new Vector3(0f, 0f, -0.05f);
            var b = origin + (Vector3)(point + direction * length) + new Vector3(0f, 0f, -0.05f);
            Line(a, b, Pale, 0.010f);
        }

        private static void SharpCorners()
        {
            var cam = SetupCamera(new Vector3(0f, 0.02f, 0f), 1.55f);

            var leftObj = new GameObject("Clipped Corners");
            leftObj.transform.position = new Vector3(-1.55f, -0.65f, 0f);
            var left = leftObj.AddComponent<MS02.VoxelGrid>();
            left.showVoxelMarkers = false;
            left.Initialize(8, 1.35f, Lit(Blue));
            var l1 = new MS02.VoxelStencil();
            l1.Initialize(true, 0.36f);
            l1.SetCenter(0.67f, 0.64f);
            left.Apply(l1);
            var l2 = new MS02.VoxelStencil();
            l2.Initialize(false, 0.15f);
            l2.SetCenter(0.66f, 0.66f);
            left.Apply(l2);
            Edges(left.Mesh, leftObj.transform.position, Wire, 0.010f, -0.025f);

            var rightObj = new GameObject("Sharp Corners");
            rightObj.transform.position = new Vector3(0.20f, -0.65f, 0f);
            var right = rightObj.AddComponent<MS03.VoxelGrid>();
            right.showVoxelMarkers = false;
            right.Initialize(8, 1.35f, 135f, Lit(Teal));
            var r1 = new MS03.VoxelStencil();
            r1.Initialize(true, 0.36f);
            r1.SetCenter(0.67f, 0.64f);
            right.Apply(r1);
            var r2 = new MS03.VoxelStencil();
            r2.Initialize(false, 0.15f);
            r2.SetCenter(0.66f, 0.66f);
            right.Apply(r2);
            Edges(right.Mesh, rightObj.transform.position, Wire, 0.010f, -0.025f);

            // Extra sharp-feature vertices: points that lie on no cell edge.
            var xs = right.Voxels.Select(v => v.position.x).Distinct().ToArray();
            var ys = right.Voxels.Select(v => v.position.y).Distinct().ToArray();
            int sharpCount = 0;
            foreach (var v in right.Mesh.vertices)
            {
                bool onEdge = xs.Any(x => Mathf.Abs(v.x - x) < 1e-4f) || ys.Any(y => Mathf.Abs(v.y - y) < 1e-4f);
                if (onEdge) continue;
                sharpCount++;
                Dot(rightObj.transform.position + v + new Vector3(0f, 0f, -0.06f), 0.036f, Sharp);
            }

            Label(new Vector3(-0.875f, 0.84f, -0.15f), "Lesson 02: Clipped Corners", cam, 0.050f);
            Label(new Vector3(0.875f, 0.84f, -0.15f), "Lesson 03: Sharp Corners", cam, 0.050f);

            Caption("CLIPPED VS SHARP CORNERS  |  SAME SQUARE + SQUARE HOLE",
                $"Right: {sharpCount} extra vertices (pink) turn triangles into quads, pentagons into hexagons");
            Footer("Outer corners become sharp quads; the hole's inner corners become sharp hexagons.");
        }

        private static void AmbiguousCases()
        {
            var cam = SetupCamera(new Vector3(0f, 0.0f, 0f), 1.5f);
            var panels = new[]
            {
                (title: "Case 6: separate", pos: new Vector3(-0.85f, 0.36f, 0f), c1: new Vector2(1.2f, 0.4f), c2: new Vector2(0.4f, 1.2f), r: 0.24f),
                (title: "Case 6: Connected", pos: new Vector3(0.85f, 0.36f, 0f), c1: new Vector2(1.2f, 0.4f), c2: new Vector2(0.4f, 1.2f), r: 0.64f),
                (title: "Case 9: separate", pos: new Vector3(-0.85f, -0.72f, 0f), c1: new Vector2(0.4f, 0.4f), c2: new Vector2(1.2f, 1.2f), r: 0.24f),
                (title: "Case 9: Connected", pos: new Vector3(0.85f, -0.72f, 0f), c1: new Vector2(0.4f, 0.4f), c2: new Vector2(1.2f, 1.2f), r: 0.64f),
            };
            const float scale = 1f;
            foreach (var panel in panels)
            {
                // A 2 x 2 grid of size 1.6 has one cell from 0.4 to 1.2 (width 0.8).
                var obj = new GameObject(panel.title);
                obj.transform.localScale = Vector3.one * scale;
                obj.transform.position = panel.pos - new Vector3(0.8f, 0.8f, 0f) * scale;
                var grid = obj.AddComponent<MS03.VoxelGrid>();
                grid.showVoxelMarkers = false;
                grid.Initialize(2, 1.6f, 135f, Lit(Teal));
                foreach (var center in new[] { panel.c1, panel.c2 })
                {
                    var square = new MS03.VoxelStencil();
                    square.Initialize(true, panel.r);
                    square.SetCenter(center.x, center.y);
                    grid.Apply(square);
                }

                Vector3 W(Vector2 p) => obj.transform.TransformPoint(new Vector3(p.x, p.y, 0f));
                Vector3 back = new Vector3(0f, 0f, -0.04f);
                var corners = new[] { new Vector2(0.4f, 0.4f), new Vector2(1.2f, 0.4f), new Vector2(1.2f, 1.2f), new Vector2(0.4f, 1.2f) };
                for (int k = 0; k < 4; k++) Line(W(corners[k]) + back, W(corners[(k + 1) % 4]) + back, Slate, 0.014f);

                // Stencil squares clipped to the cell, so overlapping outlines are visible.
                foreach (var center in new[] { panel.c1, panel.c2 })
                {
                    float x0 = Mathf.Max(0.4f, center.x - panel.r), x1 = Mathf.Min(1.2f, center.x + panel.r);
                    float y0 = Mathf.Max(0.4f, center.y - panel.r), y1 = Mathf.Min(1.2f, center.y + panel.r);
                    var z = new Vector3(0f, 0f, -0.07f);
                    Line(W(new Vector2(x0, y0)) + z, W(new Vector2(x1, y0)) + z, Orange, 0.010f);
                    Line(W(new Vector2(x1, y0)) + z, W(new Vector2(x1, y1)) + z, Orange, 0.010f);
                    Line(W(new Vector2(x1, y1)) + z, W(new Vector2(x0, y1)) + z, Orange, 0.010f);
                    Line(W(new Vector2(x0, y1)) + z, W(new Vector2(x0, y0)) + z, Orange, 0.010f);
                }

                Mesh mesh = grid.Mesh;
                Vector3[] verts = mesh.vertices;
                int[] tris = mesh.triangles;
                var seen = new HashSet<(int, int)>();
                for (int i = 0; i < tris.Length; i += 3)
                for (int e = 0; e < 3; e++)
                {
                    int a = tris[i + e], b = tris[i + (e + 1) % 3];
                    if (!seen.Add((System.Math.Min(a, b), System.Math.Max(a, b)))) continue;
                    Line(obj.transform.TransformPoint(verts[a]) + new Vector3(0f, 0f, -0.03f),
                        obj.transform.TransformPoint(verts[b]) + new Vector3(0f, 0f, -0.03f), Wire, 0.010f);
                }
                foreach (var v in verts)
                {
                    bool onEdge = Mathf.Abs(v.x - 0.4f) < 1e-4f || Mathf.Abs(v.x - 1.2f) < 1e-4f
                        || Mathf.Abs(v.y - 0.4f) < 1e-4f || Mathf.Abs(v.y - 1.2f) < 1e-4f;
                    if (!onEdge) Dot(obj.transform.TransformPoint(v) + new Vector3(0f, 0f, -0.09f), 0.032f, Sharp);
                }
                foreach (var v in grid.Voxels)
                {
                    Dot(W(v.position) + new Vector3(0f, 0f, -0.08f), 0.040f, v.state ? Blue : Slate);
                }

                Label(panel.pos + new Vector3(0f, 0.50f, -0.15f), $"{panel.title}  ({tris.Length / 3} triangles)", cam, 0.044f);
            }

            Caption("AMBIGUOUS DIAGONALS  |  CASE 6 (B + C) AND CASE 9 (A + D)",
                "Orange: stencil outlines    |    Pink: sharp points    |    Blue: filled corners");
            Footer("If the two corner outlines cross (IsBelowLine test), the corners merge into one band.");
        }

        private static void Lesson03Gameplay()
        {
            var scene = MS03.MarchingSquares03Scene.Create(2f, 10, 2, 135f, true);
            scene.Map.enabled = false;
            scene.Map.SetVoxelMarkersVisible(false);
            var cam = scene.ViewCamera;
            Frame(cam, new Vector3(0f, 0.03f, -10f), new Vector3(0f, 0.03f, 0f), 1.48f);

            foreach (var chunk in scene.Map.Chunks)
            {
                Edges(chunk.Mesh, chunk.transform.position, Wire, 0.005f, -0.02f);
            }
            Line(new Vector3(0f, -1f, -0.04f), new Vector3(0f, 1f, -0.04f), Orange, 0.010f);
            Line(new Vector3(-1f, 0f, -0.04f), new Vector3(1f, 0f, -0.04f), Orange, 0.010f);

            Caption("MARCHING SQUARES 03  |  STAYING SHARP",
                $"2 x 2 chunks (10 x 10 each)    |    {scene.Map.TotalVertexCount()} vertices    |    {scene.Map.TotalTriangleCount()} triangles");
            Footer("Squares keep right angles, circles stay round, and corners survive the orange chunk seams.");
        }

        // ---- Lesson 04 ----------------------------------------------------------------

        // Screen-space label with a dark backing box. viewport: (0,0) bottom-left .. (1,1) top-right.
        private static void ScreenLabel(Vector2 viewport, string value, int fontSize = 19)
        {
            var canvas = new GameObject("Screen label", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = 5;
            var box = new GameObject("Label background", typeof(RectTransform), typeof(Image));
            box.transform.SetParent(canvas.transform, false);
            box.GetComponent<Image>().color = new Color32(18, 26, 38, 235);
            var item = new GameObject("Label", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(box.transform, false);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = fontSize;
            text.alignment = TextAnchor.MiddleCenter;
            text.color = Color.white;
            text.supportRichText = true;
            text.horizontalOverflow = HorizontalWrapMode.Overflow;
            text.verticalOverflow = VerticalWrapMode.Overflow;
            text.text = value;
            var boxRect = box.GetComponent<RectTransform>();
            boxRect.anchorMin = viewport;
            boxRect.anchorMax = viewport;
            boxRect.pivot = new Vector2(0.5f, 0.5f);
            boxRect.anchoredPosition = Vector2.zero;
            boxRect.sizeDelta = new Vector2(text.preferredWidth + 24f, text.preferredHeight + 12f);
            var textRect = item.GetComponent<RectTransform>();
            textRect.anchorMin = Vector2.zero;
            textRect.anchorMax = Vector2.one;
            textRect.sizeDelta = Vector2.zero;
        }

        private static Camera SetupPerspective(Vector3 eye, Vector3 target, float fieldOfView)
        {
            var camObj = new GameObject("Screenshot Camera", typeof(Camera));
            camObj.tag = "MainCamera";
            var cam = camObj.GetComponent<Camera>();
            cam.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(target - eye, Vector3.up));
            cam.orthographic = false;
            cam.fieldOfView = fieldOfView;
            cam.nearClipPlane = 0.05f;
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = new Color32(26, 36, 51, 255);

            var light = new GameObject("Screenshot Light", typeof(Light)).GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.35f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.Euler(-50f, -25f, 0f);
            return cam;
        }

        private static MS04.VoxelGrid Island(string name, Vector3 position, float size, int resolution, float depth)
        {
            var obj = new GameObject(name);
            obj.transform.position = position;
            var grid = obj.AddComponent<MS04.VoxelGrid>();
            grid.Initialize(resolution, size, 135f, depth, Lit(SurfaceTeal), Lit(WallWarm));
            return grid;
        }

        private static void Stamp04(MS04.VoxelGrid grid, MS04.VoxelStencil stencil, bool fill, float radius, float x, float y)
        {
            stencil.Initialize(fill, radius);
            stencil.SetCenter(x, y);
            grid.Apply(stencil);
        }

        private static void SurfaceWallSplit()
        {
            var cam = SetupPerspective(new Vector3(0.55f, -1.95f, -2.35f), new Vector3(0.02f, 0.02f, 0.05f), 40f);
            var grid = Island("Split Island", new Vector3(-0.9f, -0.85f, 0f), 1.8f, 10, 0.35f);
            Stamp04(grid, new MS04.VoxelStencil(), true, 0.48f, 0.72f, 0.82f);
            Stamp04(grid, new MS04.VoxelStencilCircle(), true, 0.42f, 1.18f, 0.66f);
            Stamp04(grid, new MS04.VoxelStencil(), false, 0.14f, 0.62f, 0.92f);

            // Exploded view: lift the surface child toward the camera so the wall skirt below is visible.
            grid.Surface.transform.localPosition = new Vector3(0f, 0f, -0.55f);
            var origin = grid.transform.position;
            Edges(grid.SurfaceMesh, origin + new Vector3(0f, 0f, -0.55f), Wire, 0.006f, -0.004f);
            Edges(grid.WallMesh, origin, new Color32(70, 34, 20, 255), 0.005f, 0f);

            ScreenLabel(new Vector2(0.865f, 0.70f), "VoxelGridSurface\n(z = 0, lifted for view)");
            ScreenLabel(new Vector2(0.875f, 0.255f), "VoxelGridWall");

            Caption("SURFACE + WALL  |  TWO CHILD MESHES, ONE OUTLINE",
                $"Surface: {grid.SurfaceMesh.vertexCount} vertices, {grid.SurfaceMesh.triangles.Length / 3} triangles    |    Wall: {grid.WallMesh.vertexCount} vertices, {grid.WallMesh.triangles.Length / 3} triangles");
            Footer("Every cell case calls surface.Add... and wall.Add... with the same crossings and sharp point.");
        }

        private static void ExtrudedWalls()
        {
            var cam = SetupPerspective(new Vector3(0.62f, -1.75f, -1.75f), new Vector3(0.05f, 0.05f, 0.12f), 40f);
            const float depth = 0.35f;
            var grid = Island("Extruded Island", new Vector3(-0.9f, -0.85f, 0f), 1.8f, 10, depth);
            Stamp04(grid, new MS04.VoxelStencil(), true, 0.46f, 0.70f, 0.80f);
            Stamp04(grid, new MS04.VoxelStencilCircle(), true, 0.40f, 1.16f, 0.62f);
            grid.Surface.GetComponent<MeshRenderer>().enabled = false;
            var origin = grid.transform.position;
            Edges(grid.WallMesh, origin, Wire, 0.006f, 0f);
            Edges(grid.SurfaceMesh, origin, new Color32(60, 160, 170, 255), 0.004f, -0.002f);

            // Annotate one bottom/top vertex pair on the front of the square.
            Vector3[] v = grid.WallMesh.vertices;
            int pair = Enumerable.Range(0, v.Length / 2).Select(k => k * 2)
                .OrderBy(k => v[k].y + Mathf.Abs(v[k].x - 0.45f) * 0.5f).First();
            Vector3 bottom = origin + v[pair], top = origin + v[pair + 1];
            Line(top + new Vector3(0f, -0.03f, 0f), bottom + new Vector3(0f, -0.03f, 0f), Orange, 0.012f);
            Dot(top, 0.026f, Green);
            Dot(bottom, 0.026f, Orange);
            ScreenLabel(new Vector2(0.255f, 0.78f),
                "<color=#5BE0A8>●</color> top vertex: z = 0  (index a + 1)\n" +
                $"<color=#FF9A3C>●</color> bottom vertex: z = wallDepth = {depth:0.00}  (index a)", 18);

            Caption("EXTRUDED WALLS  |  EACH CROSSING BECOMES A VERTEX PAIR",
                "AddSection(a, b): triangles (a, b, b + 1) and (a, b + 1, a + 1)    |    top < bottom faces outward");
            Footer("Teal lines: hidden top surface    |    Dark lines: wall quads stretched from z = 0 to z = wallDepth");
        }

        private static void WallLighting()
        {
            var cam = SetupPerspective(new Vector3(0.0f, -1.85f, -1.70f), new Vector3(0.0f, 0.02f, 0.10f), 50f);
            var round = Island("Smooth Island", new Vector3(-1.32f, -0.55f, 0f), 1.1f, 8, 0.32f);
            Stamp04(round, new MS04.VoxelStencilCircle(), true, 0.42f, 0.55f, 0.55f);
            var square = Island("Sharp Island", new Vector3(0.22f, -0.55f, 0f), 1.1f, 8, 0.32f);
            Stamp04(square, new MS04.VoxelStencil(), true, 0.40f, 0.55f, 0.55f);

            foreach (var grid in new[] { round, square })
            {
                // Short arrows at mid-height show the stored wall normals.
                Vector3[] v = grid.WallMesh.vertices;
                Vector3[] n = grid.WallMesh.normals;
                var origin = grid.transform.position;
                for (int k = 0; k < v.Length; k += 2)
                {
                    if (n[k].y > 0.2f) continue;
                    Vector3 mid = origin + (v[k] + v[k + 1]) * 0.5f;
                    Line(mid, mid + n[k] * 0.16f, Green, 0.008f);
                }
            }

            ScreenLabel(new Vector2(0.27f, 0.79f), "Smooth: one normal per crossing");
            ScreenLabel(new Vector2(0.73f, 0.79f), "Sharp: two pairs, two normals");

            Caption("WALL LIGHTING  |  INTERPOLATED VS SPLIT NORMALS",
                "Circle: neighboring crossings share normals, light fades smoothly    |    Square: corner pairs duplicated");
            Footer("Green: stored vertex normals. The square's corners change brightness in one crisp step.");
        }

        private static void Lesson04Gameplay()
        {
            var scene = MS04.MarchingSquares04Scene.Create(2f, 10, 2, 135f, 0.25f, true);
            scene.Map.enabled = false;
            foreach (var chunk in scene.Map.Chunks)
            {
                Edges(chunk.SurfaceMesh, chunk.transform.position, Wire, 0.003f, -0.003f);
            }
            Caption("MARCHING SQUARES 04  |  ERECTING WALLS",
                $"Surface: {scene.Map.TotalSurfaceTriangleCount()} triangles    |    Wall: {scene.Map.TotalWallTriangleCount()} triangles    |    wallDepth 0.25");
            Footer("Click to sculpt: the Input System ray hits the z = 0 plane and both meshes rebuild.");
        }
    }
}
