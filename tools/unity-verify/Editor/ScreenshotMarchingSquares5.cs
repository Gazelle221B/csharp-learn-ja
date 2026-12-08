using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using MS05 = CSharpLearn.MarchingSquares.BeingColorful;

namespace UnityVerify
{
    // Lesson 05 (Being Colorful).
    internal static partial class ScreenshotMarchingSquares
    {
        private static readonly Color WallLine = new Color32(255, 214, 102, 255);

        private static Color StateColor(int state) =>
            state == 0 ? Slate : MS05.VoxelMap.DefaultSurfaceColor(state);

        private static MS05.VoxelMaterials[] Materials05() => Enumerable.Range(1, 3)
            .Select(m => new MS05.VoxelMaterials(Lit(MS05.VoxelMap.DefaultSurfaceColor(m)), Lit(MS05.VoxelMap.DefaultWallColor(m))))
            .ToArray();

        private static MS05.VoxelGrid Grid05(string name, Vector3 position, int resolution, float size,
            float maxParallelAngle = 5f, float depth = 0.25f)
        {
            var obj = new GameObject(name);
            obj.transform.position = position;
            var grid = obj.AddComponent<MS05.VoxelGrid>();
            grid.Initialize(resolution, size, 135f, maxParallelAngle, depth, Materials05());
            return grid;
        }

        private static void Stamp05(MS05.VoxelGrid grid, MS05.VoxelStencil stencil, int fill, float radius, float x, float y)
        {
            stencil.Initialize(fill, radius);
            stencil.SetCenter(x, y);
            grid.Apply(stencil);
        }

        private static IEnumerable<int> States(MS05.VoxelGrid grid) => Enumerable.Range(1, grid.FillTypeCount);

        // ---- Lesson 05 ----------------------------------------------------------------

        private static void MultiFillRenderers()
        {
            var cam = SetupPerspective(new Vector3(0.35f, -2.05f, -2.55f), new Vector3(0.02f, -0.08f, 0.10f), 40f);
            var grid = Grid05("Colorful Island", new Vector3(-0.9f, -0.9f, 0f), 12, 1.8f, 5f, 0.3f);
            Stamp05(grid, new MS05.VoxelStencil(), 1, 0.46f, 0.60f, 1.02f);
            Stamp05(grid, new MS05.VoxelStencilCircle(), 2, 0.46f, 1.18f, 1.06f);
            Stamp05(grid, new MS05.VoxelStencil(), 3, 0.34f, 0.92f, 0.50f);

            // Exploded view: pull each color's surface + wall apart, so the open seams between colors show.
            // renderers[3] moves down less than the others pull up, so its wall keeps clear of the footer.
            var offsets = new Dictionary<int, Vector3>
            {
                [1] = new Vector3(-0.30f, 0.12f, 0f),
                [2] = new Vector3(0.30f, 0.16f, 0f),
                [3] = new Vector3(0.02f, -0.20f, 0f),
            };
            var origin = grid.transform.position;
            foreach (int m in States(grid))
            {
                grid.Surface(m).transform.localPosition = offsets[m];
                grid.Wall(m).transform.localPosition = offsets[m];
                Edges(grid.SurfaceMesh(m), origin + offsets[m], Wire, 0.004f, -0.003f);
            }

            Vector2 Center(int m)
            {
                Vector3[] v = grid.SurfaceMesh(m).vertices;
                Vector3 sum = Vector3.zero;
                foreach (var p in v) sum += p;
                Vector3 world = origin + offsets[m] + sum / Mathf.Max(1, v.Length);
                return cam.WorldToViewportPoint(world);
            }

            ScreenLabel(Center(1) + new Vector2(-0.17f, 0.10f), "renderers[1]\nSurface 1 + Wall 1", 17);
            ScreenLabel(Center(2) + new Vector2(0.18f, 0.10f), "renderers[2]\nSurface 2 + Wall 2", 17);
            ScreenLabel(Center(3) + new Vector2(0.30f, 0.0f), "renderers[3]\nSurface 3 + Wall 3", 17);

            string counts = string.Join("    |    ", States(grid).Select(m =>
                $"{m}: {grid.SurfaceMesh(m).triangles.Length / 3} + {grid.WallMesh(m).triangles.Length / 3} tris"));
            Caption("MULTI-FILL RENDERERS  |  ONE SURFACE + WALL PER FILL STATE", counts);
            Footer("Exploded view: the cuts between two colors stay open. Walls only face empty space (state 0).");
        }

        // A 2 x 2 voxel grid of size 2 has exactly one cell, from (0.5, 0.5) to (1.5, 1.5).
        private static void JunctionPanel(string title, Vector3 center, System.Action<MS05.VoxelGrid> paint, Camera cam)
        {
            var grid = Grid05(title, center - new Vector3(1f, 1f, 0f), 2, 2f);
            paint(grid);
            var origin = grid.transform.position;
            Vector3 W(Vector2 p, float z) => origin + new Vector3(p.x, p.y, z);

            var corners = new[] { new Vector2(0.5f, 0.5f), new Vector2(1.5f, 0.5f), new Vector2(1.5f, 1.5f), new Vector2(0.5f, 1.5f) };
            for (int k = 0; k < 4; k++) Line(W(corners[k], -0.04f), W(corners[(k + 1) % 4], -0.04f), Slate, 0.014f);

            var xs = new[] { 0.5f, 1.5f };
            foreach (int m in States(grid))
            {
                Edges(grid.SurfaceMesh(m), origin, Wire, 0.008f, -0.03f);
                // Wall sections seen from above: each one is a yellow line along the outline.
                Vector3[] wv = grid.WallMesh(m).vertices;
                int[] wt = grid.WallMesh(m).triangles;
                for (int i = 0; i < wt.Length; i += 6)
                {
                    Line(W(wv[wt[i]], -0.06f), W(wv[wt[i + 1]], -0.06f), WallLine, 0.028f);
                }
                foreach (var v in grid.SurfaceMesh(m).vertices)
                {
                    bool onEdge = xs.Any(x => Mathf.Abs(v.x - x) < 1e-4f) || xs.Any(y => Mathf.Abs(v.y - y) < 1e-4f);
                    if (!onEdge) Dot(W(v, -0.09f), 0.045f, Sharp);
                    else if (!corners.Any(c => Vector2.Distance(c, v) < 1e-4f)) Dot(W(v, -0.08f), 0.026f, Orange);
                }
            }
            foreach (var v in grid.Voxels)
            {
                Dot(W(v.position, -0.08f), 0.060f, StateColor(v.state));
                string corner = v.position.y < 1f ? (v.position.x < 1f ? "A" : "B") : (v.position.x < 1f ? "C" : "D");
                Label(W(v.position, -0.15f) + new Vector3(0f, v.position.y < 1f ? -0.15f : 0.15f, 0f),
                    $"{corner}={v.state}", cam, 0.040f);
            }
            Label(center + new Vector3(0f, 0.80f, -0.15f), title, cam, 0.044f);
        }

        private static void ThreeAndFourStates()
        {
            var cam = SetupCamera(new Vector3(0f, 0.04f, 0f), 1.52f);

            JunctionPanel("0012: FeatureNEW", new Vector3(-1.24f, -0.02f, 0f), grid =>
            {
                Stamp05(grid, new MS05.VoxelStencil(), 1, 0.90f, 1.0f, 0.0f);
                Stamp05(grid, new MS05.VoxelStencilCircle(), 2, 0.52f, 0.38f, 1.68f);
                Stamp05(grid, new MS05.VoxelStencil(), 3, 0.62f, 1.82f, 1.75f);
            }, cam);

            JunctionPanel("0102: CheckedFeatureSE", new Vector3(0f, -0.02f, 0f), grid =>
            {
                Stamp05(grid, new MS05.VoxelStencil(), 1, 0.90f, 0.0f, 1.0f);
                Stamp05(grid, new MS05.VoxelStencil(), 2, 0.55f, 1.70f, 0.30f);
                Stamp05(grid, new MS05.VoxelStencilCircle(), 3, 0.62f, 1.70f, 1.72f);
            }, cam);

            JunctionPanel("0123: FillJoinedCorners", new Vector3(1.24f, -0.02f, 0f), grid =>
            {
                Stamp05(grid, new MS05.VoxelStencilCircle(), 1, 0.78f, 0.36f, 0.40f);
                Stamp05(grid, new MS05.VoxelStencil(), 2, 0.75f, 1.80f, 0.30f);
                Stamp05(grid, new MS05.VoxelStencilCircle(), 3, 0.80f, 0.40f, 1.75f);
            }, cam);

            Caption("THREE AND FOUR STATES  |  ONE SHARED JUNCTION POINT PER CELL",
                "Big dots: corner state (slate = 0, empty)    |    Orange: shared crossings    |    Pink: junction point");
            Footer("Yellow: wall sections, only where a color meets the empty corner. AddFrom* / AddTo* stop at the pink point.");
        }

        // Paints a thin diagonal band through a grid directly: inside both half-planes (p - c) . n < w.
        // Each crossing lies on the side line that separates the two voxels; the normal points out of the band.
        internal static void PaintBand(MS05.VoxelGrid grid, int fill, Vector2 c, float w, Vector2 n1, Vector2 n2)
        {
            bool Inside(Vector2 p) => Vector2.Dot(p - c, n1) < w && Vector2.Dot(p - c, n2) < w;
            MS05.Voxel[] voxels = grid.Voxels;
            int r = grid.resolution;
            foreach (var v in voxels)
            {
                v.state = Inside(v.position) ? fill : 0;
                v.xEdge = v.yEdge = float.MinValue;
                v.xNormal = v.yNormal = Vector2.zero;
            }
            void Cross(MS05.Voxel min, MS05.Voxel max, bool horizontal)
            {
                if (min.state == max.state) return;
                foreach (Vector2 n in new[] { n1, n2 })
                {
                    float f0 = Vector2.Dot(min.position - c, n) - w, f1 = Vector2.Dot(max.position - c, n) - w;
                    if ((f0 < 0f) == (f1 < 0f)) continue;
                    Vector2 p = Vector2.Lerp(min.position, max.position, f0 / (f0 - f1));
                    if (horizontal) { min.xEdge = p.x; min.xNormal = n; }
                    else { min.yEdge = p.y; min.yNormal = n; }
                    return;
                }
            }
            for (int y = 0; y < r; y++)
            for (int x = 0; x < r; x++)
            {
                int i = y * r + x;
                if (x + 1 < r) Cross(voxels[i], voxels[i + 1], true);
                if (y + 1 < r) Cross(voxels[i], voxels[i + r], false);
            }
            grid.Triangulate();
        }

        internal static Vector2 Rotate(Vector2 v, float degrees)
        {
            float rad = degrees * Mathf.Deg2Rad, cos = Mathf.Cos(rad), sin = Mathf.Sin(rad);
            return new Vector2(v.x * cos - v.y * sin, v.x * sin + v.y * cos);
        }

        private static void ParallelCircles()
        {
            var cam = SetupCamera(new Vector3(0f, 0.02f, 0f), 1.45f);
            // Two nearly parallel outlines, 3 degrees apart: a thin band running diagonally through the cells.
            Vector2 n1 = Rotate(new Vector2(1f, -1f).normalized, 1.5f);
            Vector2 n2 = Rotate(new Vector2(-1f, 1f).normalized, -1.5f);
            var panels = new[] { (angle: 0f, x: -0.86f), (angle: 5f, x: 0.86f) };
            foreach (var panel in panels)
            {
                var grid = Grid05($"Band {panel.angle}", new Vector3(panel.x - 0.75f, -0.82f, 0f), 6, 1.5f, panel.angle);
                PaintBand(grid, 2, new Vector2(0.75f, 0.75f), 0.085f, n1, n2);
                var origin = grid.transform.position;
                Edges(grid.SurfaceMesh(2), origin, Wire, 0.008f, -0.03f);
                Vector3[] wv = grid.WallMesh(2).vertices;
                int[] wt = grid.WallMesh(2).triangles;
                for (int i = 0; i < wt.Length; i += 6)
                {
                    Line(origin + wv[wt[i]] + new Vector3(0f, 0f, -0.06f), origin + wv[wt[i + 1]] + new Vector3(0f, 0f, -0.06f), WallLine, 0.016f);
                }
                foreach (var v in grid.Voxels)
                {
                    Dot(origin + new Vector3(v.position.x, v.position.y, -0.08f), 0.030f, StateColor(v.state));
                    if (v.xEdge != float.MinValue) NormalArrow(origin + new Vector3(v.xEdge, v.position.y, 0f), v.xNormal);
                    if (v.yEdge != float.MinValue) NormalArrow(origin + new Vector3(v.position.x, v.yEdge, 0f), v.yNormal);
                }
                string verdict = panel.angle > 0f ? "bridged by IsParallel" : "pinched apart";
                Label(new Vector3(panel.x, 0.86f, -0.15f), $"maxParallelAngle = {panel.angle:0}°: {verdict}", cam, 0.046f);
            }
            Caption("PARALLEL OUTLINES  |  A THIN BAND THROUGH DIAGONAL CELLS",
                "The two outlines differ by 3°    |    dot(n1, -n2) = cos 3° = 0.9986    |    green: stored normals");
            Footer("0°: the band breaks into corners. 5°: HasConnectionAD sees parallel outlines and joins them.");
        }

        private static void Lesson05Gameplay()
        {
            var scene = MS05.MarchingSquares05Scene.Create(2f, 10, 2, 135f, 5f, 0.25f, true);
            scene.Map.enabled = false;
            foreach (var chunk in scene.Map.Chunks)
            foreach (int m in States(chunk))
            {
                Edges(chunk.SurfaceMesh(m), chunk.transform.position, Wire, 0.003f, -0.003f);
            }
            string counts = string.Join("    |    ", Enumerable.Range(1, 3).Select(m =>
                $"color {m}: {scene.Map.SurfaceTriangleCount(m)} + {scene.Map.WallTriangleCount(m)} tris"));
            Caption("MARCHING SQUARES 05  |  BEING COLORFUL", counts);
            Footer("Three colors share their borders without walls; only the outline toward empty space is raised.");
        }
    }
}
