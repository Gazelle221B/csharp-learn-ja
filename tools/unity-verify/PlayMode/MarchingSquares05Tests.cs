using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using MS05 = CSharpLearn.MarchingSquares.BeingColorful;

namespace UnityVerify
{
    public sealed class MarchingSquares05Tests : InputTestFixture
    {
        GameObject owner;

        [TearDown]
        public override void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            base.TearDown();
        }

        GameObject Child(string name)
        {
            var go = new GameObject(name);
            if (owner == null) owner = go;
            else go.transform.SetParent(owner.transform, false);
            return go;
        }

        // A single cell: A (0.25, 0.25), B (0.75, 0.25), C (0.25, 0.75), D (0.75, 0.75).
        MS05.VoxelGrid CreateCell(string name, int fillTypes = 3, float maxParallelAngle = 5f, float wallDepth = 0.25f)
        {
            var grid = Child(name).AddComponent<MS05.VoxelGrid>();
            grid.Initialize(2, 1f, 135f, maxParallelAngle, wallDepth, null, fillTypes);
            return grid;
        }

        static void Stamp(MS05.VoxelGrid grid, MS05.VoxelStencil stencil, int fill, float radius, Vector2 center)
        {
            stencil.Initialize(fill, radius);
            stencil.SetCenter(center.x, center.y);
            grid.Apply(stencil);
        }

        static float SurfaceArea(Mesh mesh)
        {
            Vector3[] v = mesh.vertices;
            int[] t = mesh.triangles;
            float area = 0f;
            for (int i = 0; i < t.Length; i += 3) area += -Vector3.Cross(v[t[i + 1]] - v[t[i]], v[t[i + 2]] - v[t[i]]).z * 0.5f;
            return area;
        }

        static float Side(Vector2 p, Vector2 start, Vector2 end) =>
            (end.x - start.x) * (p.y - start.y) - (end.y - start.y) * (p.x - start.x);

        // Clockwise triangles: the inside is right of every edge. Tolerance > 0 also accepts points on edges.
        static bool InsideSurface(Mesh surface, Vector2 p, Vector2 offset = default, float tolerance = 1e-7f)
        {
            Vector3[] v = surface.vertices;
            int[] t = surface.triangles;
            for (int i = 0; i < t.Length; i += 3)
            {
                Vector2 a = (Vector2)v[t[i]] + offset, b = (Vector2)v[t[i + 1]] + offset, c = (Vector2)v[t[i + 2]] + offset;
                if (Side(p, a, b) <= tolerance && Side(p, b, c) <= tolerance && Side(p, c, a) <= tolerance) return true;
            }
            return false;
        }

        static void AssertClockwise(Mesh surface, string label)
        {
            Vector3[] v = surface.vertices;
            int[] t = surface.triangles;
            for (int i = 0; i < t.Length; i += 3)
            {
                Assert.That(Vector3.Cross(v[t[i + 1]] - v[t[i]], v[t[i + 2]] - v[t[i]]).z, Is.LessThan(-1e-9f),
                    $"{label}: triangle {i / 3} must be clockwise from -Z and not degenerate");
            }
            Assert.That(v.All(p => Mathf.Abs(p.z) < 1e-6f), Is.True, $"{label}: surface lies at z = 0");
        }

        static float TriangleArea(Vector3 a, Vector3 b, Vector3 c) => Vector3.Cross(b - a, c - a).magnitude * 0.5f;

        // Every wall triangle must face away from the nearest of the given filled corners.
        static void AssertFacesAwayFrom(Mesh wall, Vector2[] corners, string label)
        {
            Vector3[] v = wall.vertices;
            int[] t = wall.triangles;
            Assert.That(t.Length, Is.GreaterThan(0), label);
            for (int i = 0; i < t.Length; i += 3)
            {
                Vector3 face = Vector3.Cross(v[t[i + 1]] - v[t[i]], v[t[i + 2]] - v[t[i]]).normalized;
                Vector2 middle = (v[t[i]] + v[t[i + 1]] + v[t[i + 2]]) / 3f;
                Vector2 corner = corners.OrderBy(c => Vector2.Distance(c, middle)).First();
                Assert.That(Vector2.Dot(new Vector2(face.x, face.y), (middle - corner).normalized), Is.GreaterThan(0.9f),
                    $"{label}: triangle {i / 3} face {face} must point away from corner {corner}");
            }
        }

        // Each AddSection writes (a, b, b + 1) and (a, b + 1, a + 1): bottom vertices a / b at z = depth, tops at z = 0.
        // A wall that cuts across a band (a pinched corner) keeps the band edges' normals, which run along the cut,
        // so callers can skip the normal comparison and test the faces against the filled corners instead.
        static float AssertWallFacesOutward(Mesh wall, string label, float depth = 0.25f, bool compareNormals = true)
        {
            Vector3[] v = wall.vertices;
            Vector3[] n = wall.normals;
            int[] t = wall.triangles;
            Assert.That(t.Length % 6, Is.EqualTo(0), label);
            float totalLength = 0f;
            for (int i = 0; i < t.Length; i += 6)
            {
                int a = t[i], b = t[i + 1];
                string section = $"{label}: section {i / 6}";
                Assert.That(new[] { t[i], t[i + 1], t[i + 2], t[i + 3], t[i + 4], t[i + 5] },
                    Is.EqualTo(new[] { a, b, b + 1, a, b + 1, a + 1 }), section);
                Assert.That(v[a].z, Is.EqualTo(depth).Within(1e-6f), section);
                Assert.That(v[b].z, Is.EqualTo(depth).Within(1e-6f), section);
                Assert.That(v[a + 1].z, Is.EqualTo(0f).Within(1e-6f), section);
                Assert.That(v[b + 1].z, Is.EqualTo(0f).Within(1e-6f), section);
                float length = Vector2.Distance(v[a], v[b]);
                float area = TriangleArea(v[a], v[b], v[b + 1]) + TriangleArea(v[a], v[b + 1], v[a + 1]);
                Assert.That(area, Is.EqualTo(length * depth).Within(1e-5f), section);
                totalLength += length;
            }
            for (int i = 0; i < t.Length; i += 3)
            {
                Vector3 face = Vector3.Cross(v[t[i + 1]] - v[t[i]], v[t[i + 2]] - v[t[i]]);
                Assert.That(face.sqrMagnitude, Is.GreaterThan(1e-12f), $"{label}: degenerate wall triangle {i / 3}");
                face.Normalize();
                Assert.That(Mathf.Abs(face.z), Is.LessThan(1e-4f), $"{label}: wall must be vertical");
                if (!compareNormals) continue;
                Vector3 average = (n[t[i]] + n[t[i + 1]] + n[t[i + 2]]).normalized;
                Assert.That(Vector3.Dot(face, average), Is.GreaterThan(0.5f), $"{label}: triangle {i / 3} face {face} vs normal {average}");
            }
            return totalLength;
        }

        static List<(Vector2 from, Vector2 to, Vector2 normal)> WallSegments(Mesh wall, Vector2 offset = default)
        {
            Vector3[] v = wall.vertices;
            Vector3[] n = wall.normals;
            int[] t = wall.triangles;
            var segments = new List<(Vector2, Vector2, Vector2)>();
            for (int i = 0; i < t.Length; i += 6) segments.Add(((Vector2)v[t[i]] + offset, (Vector2)v[t[i + 1]] + offset, n[t[i]]));
            return segments;
        }

        // Every stored crossing normal points from the higher state toward the lower one.
        static void AssertNormalsPointDown(MS05.VoxelGrid grid, string label)
        {
            MS05.Voxel[] v = grid.Voxels;
            int r = grid.resolution;
            int checkedEdges = 0;
            for (int y = 0; y < r; y++)
            for (int x = 0; x < r; x++)
            {
                MS05.Voxel a = v[y * r + x];
                if (x + 1 < r && a.state != v[y * r + x + 1].state && a.xEdge != float.MinValue)
                {
                    float expected = a.state > v[y * r + x + 1].state ? 1f : -1f;
                    Assert.That(a.xNormal.x * expected, Is.GreaterThan(0f), $"{label}: xNormal at ({x}, {y}) {a.xNormal}");
                    checkedEdges++;
                }
                if (y + 1 < r && a.state != v[(y + 1) * r + x].state && a.yEdge != float.MinValue)
                {
                    float expected = a.state > v[(y + 1) * r + x].state ? 1f : -1f;
                    Assert.That(a.yNormal.y * expected, Is.GreaterThan(0f), $"{label}: yNormal at ({x}, {y}) {a.yNormal}");
                    checkedEdges++;
                }
            }
            Assert.That(checkedEdges, Is.GreaterThan(0), label);
        }

        [Test]
        public void MS05_多状態ステンシルの法線が常に高い状態から低い状態へ向かい塗り替えで反転する()
        {
            // Hand-made edge: Validate flips only when the order of the two states disagrees with the normal.
            var left = new MS05.Voxel { state = 1, xEdge = 0.4f, xNormal = Vector2.right, yEdge = 0.4f, yNormal = Vector2.up };
            var right = new MS05.Voxel { state = 2 };
            MS05.VoxelStencil.ValidateHorizontalNormal(left, right);
            Assert.That(left.xNormal, Is.EqualTo(Vector2.left), "1 < 2: points toward state 1");
            MS05.VoxelStencil.ValidateHorizontalNormal(left, right);
            Assert.That(left.xNormal, Is.EqualTo(Vector2.left), "Already correct: unchanged");
            right.state = 0;
            MS05.VoxelStencil.ValidateHorizontalNormal(left, right);
            Assert.That(left.xNormal, Is.EqualTo(Vector2.right), "1 > 0: points toward empty again");
            var above = new MS05.Voxel { state = 3 };
            MS05.VoxelStencil.ValidateVerticalNormal(left, above);
            Assert.That(left.yNormal, Is.EqualTo(Vector2.down));
            above.state = 0;
            MS05.VoxelStencil.ValidateVerticalNormal(left, above);
            Assert.That(left.yNormal, Is.EqualTo(Vector2.up));

            // Square: the left half keeps state 1 and its crossing at x = 0.45; the right half is repainted
            // 0 -> 2 -> 3 -> 0 -> 1. The kept crossing must follow the new order each time.
            var grid = Child("MS05 Square Normals").AddComponent<MS05.VoxelGrid>();
            grid.Initialize(4, 1f, 135f, 5f, 0.25f);
            MS05.Voxel edge = grid.Voxels[1 * 4 + 1];
            Stamp(grid, new MS05.VoxelStencil(), 1, 0.45f, new Vector2(0f, 0.5f));
            Assert.That(edge.xEdge, Is.EqualTo(0.45f).Within(1e-6f));
            Assert.That(edge.xNormal, Is.EqualTo(Vector2.right), "state 1 | state 0");
            int[] sequence = { 2, 3, 0, 1 };
            Vector2[] expected = { Vector2.left, Vector2.left, Vector2.right, Vector2.zero };
            for (int k = 0; k < sequence.Length; k++)
            {
                Stamp(grid, new MS05.VoxelStencil(), sequence[k], 0.45f, new Vector2(1f, 0.5f));
                Assert.That(grid.Voxels[1 * 4 + 2].state, Is.EqualTo(sequence[k]));
                Assert.That(edge.xNormal, Is.EqualTo(expected[k]), $"1 | {sequence[k]}");
                if (sequence[k] == 1) Assert.That(edge.xEdge, Is.EqualTo(float.MinValue), "Same state: no crossing");
                else Assert.That(edge.xEdge, Is.EqualTo(0.45f).Within(1e-6f), $"1 | {sequence[k]}: kept crossing");
            }

            // Circle: 0 -> 1 -> 2 -> 1 -> 0 inside a ring of state 2. Normals stay radial, pointing down in state.
            var round = Child("MS05 Circle Normals").AddComponent<MS05.VoxelGrid>();
            round.Initialize(8, 1f, 135f, 5f, 0.25f);
            var center = new Vector2(0.52f, 0.47f);
            Stamp(round, new MS05.VoxelStencilCircle(), 2, 0.42f, center);
            foreach (int fill in new[] { 1, 2, 1, 0 })
            {
                Stamp(round, new MS05.VoxelStencilCircle(), fill, 0.22f, center);
                AssertNormalsPointDown(round, $"circle fill {fill}");
                foreach (MS05.Voxel v in round.Voxels)
                {
                    if (v.xEdge != float.MinValue)
                    {
                        Vector2 radial = (v.XEdgePoint - center).normalized;
                        Assert.That(Mathf.Abs(Vector2.Dot(v.xNormal, radial)), Is.GreaterThan(0.999f), "Circle normals stay radial");
                    }
                }
            }

            // Many random squares and circles with states 0..3: the invariant holds after every stamp.
            var mixed = Child("MS05 Mixed Normals").AddComponent<MS05.VoxelGrid>();
            mixed.Initialize(10, 1f, 135f, 5f, 0.25f);
            var random = new System.Random(5);
            for (int k = 0; k < 40; k++)
            {
                MS05.VoxelStencil stencil = random.Next(2) == 0 ? new MS05.VoxelStencil() : new MS05.VoxelStencilCircle();
                Stamp(mixed, stencil, random.Next(4), 0.08f + (float)random.NextDouble() * 0.25f,
                    new Vector2((float)random.NextDouble(), (float)random.NextDouble()));
                if (mixed.Voxels.Select(v => v.state).Distinct().Count() > 1) AssertNormalsPointDown(mixed, $"stamp {k}");
            }
        }

        // Builds one cell from an equivalence pattern: the labels are mapped to concrete states, every edge with
        // two different states gets a crossing at parameter t, and its normal points from the higher state.
        MS05.VoxelGrid BuildPattern(string pattern, int[] map, float t)
        {
            MS05.VoxelGrid cell = CreateCell($"MS05 {pattern} {string.Join("", map)} {t}", 4);
            MS05.Voxel[] v = cell.Voxels;
            for (int k = 0; k < 4; k++) v[k].state = map[pattern[k] - '0'];
            void X(MS05.Voxel min, MS05.Voxel max)
            {
                if (min.state == max.state) return;
                min.xEdge = 0.25f + 0.5f * t;
                min.xNormal = new Vector2(min.state > max.state ? 1f : -1f, 0f);
            }
            void Y(MS05.Voxel min, MS05.Voxel max)
            {
                if (min.state == max.state) return;
                min.yEdge = 0.25f + 0.5f * t;
                min.yNormal = new Vector2(0f, min.state > max.state ? 1f : -1f);
            }
            X(v[0], v[1]);
            X(v[2], v[3]);
            Y(v[0], v[2]);
            Y(v[1], v[3]);
            cell.Triangulate();
            return cell;
        }

        static readonly string[] Patterns =
        {
            "0000", "0001", "0010", "0100", "0111", "0011", "0101", "0110",
            "0012", "0102", "0121", "0122", "0112", "0120", "0123",
        };

        [Test]
        public void MS05_全15同値パターンで表面積一致と空き境界のみの壁生成を検証する()
        {
            Assert.That(Patterns.Distinct().Count(), Is.EqualTo(15));
            int[][] maps =
            {
                new[] { 0, 1, 2, 3 }, new[] { 1, 2, 3, 4 }, new[] { 3, 2, 1, 0 }, new[] { 4, 1, 3, 2 }, new[] { 2, 0, 4, 1 },
            };
            int wallScenarios = 0, fullScenarios = 0;
            foreach (string pattern in Patterns)
            foreach (int[] map in maps)
            foreach (float t in new[] { 0.5f, 0.3f })
            {
                MS05.VoxelGrid cell = BuildPattern(pattern, map, t);
                string label = $"{pattern} as {string.Join("", pattern.Select(ch => map[ch - '0']))}, t = {t}";
                MS05.Voxel[] v = cell.Voxels;
                Assert.That(MS05.VoxelGrid.PatternOf(v[0].state, v[1].state, v[2].state, v[3].state), Is.EqualTo(pattern), label);

                // Every edge crossing lies on x = s or y = s, so each corner owns an exact rectangle.
                float s = 0.25f + 0.5f * t;
                float[] cornerArea = { (s - 0.25f) * (s - 0.25f), (0.75f - s) * (s - 0.25f), (s - 0.25f) * (0.75f - s), (0.75f - s) * (0.75f - s) };
                float filledTotal = 0f;
                for (int m = 1; m <= cell.FillTypeCount; m++)
                {
                    Mesh surface = cell.SurfaceMesh(m);
                    AssertClockwise(surface, $"{label} state {m}");
                    float expected = 0f;
                    for (int k = 0; k < 4; k++) if (v[k].state == m) expected += cornerArea[k];
                    Assert.That(SurfaceArea(surface), Is.EqualTo(expected).Within(1e-5f), $"{label}: area of state {m}");
                    filledTotal += SurfaceArea(surface);
                }
                int filledCorners = v.Count(x => x.Filled);
                if (filledCorners == 4)
                {
                    Assert.That(filledTotal, Is.EqualTo(0.25f).Within(1e-5f), $"{label}: colors tile the cell");
                }

                // Walls exist exactly along the borders between a filled and an empty corner rectangle.
                float expectedWall = 0f;
                (int p, int q, float length)[] neighbors =
                {
                    (0, 1, s - 0.25f), (0, 2, s - 0.25f), (1, 3, 0.75f - s), (2, 3, 0.75f - s),
                };
                foreach (var (p, q, length) in neighbors)
                {
                    if (v[p].Filled != v[q].Filled) expectedWall += length;
                }
                float wallLength = 0f;
                int wallTriangles = 0;
                for (int m = 1; m <= cell.FillTypeCount; m++)
                {
                    Mesh wall = cell.WallMesh(m);
                    wallTriangles += wall.triangles.Length / 3;
                    wallLength += AssertWallFacesOutward(wall, $"{label} wall {m}");
                    foreach (var segment in WallSegments(wall))
                    {
                        // In front of the wall lies empty space, behind it this state's surface.
                        Vector2 direction = (segment.to - segment.from).normalized;
                        var outward = new Vector2(-direction.y, direction.x);
                        Assert.That(Vector2.Dot(outward, segment.normal), Is.GreaterThan(0.5f), $"{label}: wall {m} normal");
                        Vector2 middle = (segment.from + segment.to) * 0.5f;
                        Assert.That(InsideSurface(cell.SurfaceMesh(m), middle - outward * 0.02f), Is.True, $"{label}: state {m} behind wall");
                        for (int o = 1; o <= cell.FillTypeCount; o++)
                        {
                            Assert.That(InsideSurface(cell.SurfaceMesh(o), middle + outward * 0.02f), Is.False, $"{label}: empty in front of wall {m}");
                        }
                    }
                }
                Assert.That(wallLength, Is.EqualTo(expectedWall).Within(1e-5f), $"{label}: wall length");
                if (filledCorners == 4 || filledCorners == 0)
                {
                    Assert.That(wallTriangles, Is.EqualTo(0), $"{label}: no wall between two colors");
                    fullScenarios++;
                }
                else
                {
                    Assert.That(wallTriangles, Is.GreaterThan(0), label);
                    wallScenarios++;
                }
                Object.DestroyImmediate(cell.gameObject);
            }
            Assert.That(wallScenarios, Is.GreaterThan(40));
            Assert.That(fullScenarios, Is.GreaterThan(30));
        }

        // B is an acute wedge (40°): its two outline normals, seen from B, are 140° apart.
        static void PaintWedge(MS05.Voxel[] v, int d)
        {
            // Line 1: x = 0.5 (A-B and C-D). Line 2 through BD (0.75, 0.35) with B-outward normal n2.
            Vector2 n2 = new Vector2(Mathf.Cos(40f * Mathf.Deg2Rad), Mathf.Sin(40f * Mathf.Deg2Rad));
            v[0].state = 1; v[1].state = 2; v[2].state = 1; v[3].state = d;
            v[0].xEdge = 0.5f; v[0].xNormal = Vector2.left;                          // from B (2) toward A (1)
            v[1].yEdge = 0.35f; v[1].yNormal = d > 2 ? -n2 : n2;                     // from the higher state
            v[2].xEdge = 0.5f; v[2].xNormal = d > 1 ? Vector2.left : Vector2.right;  // between C (1) and D
        }

        [Test]
        public void MS05_CheckedFeatureSEのbとd比較と3色三重点FeatureAverageを検証する()
        {
            // a = 1, b = 2, c = 1, d = 3: b < d but b > c. Corner B's second edge is B-D, so the flip must use d.
            MS05.VoxelGrid grid = CreateCell("MS05 Checked SE");
            PaintWedge(grid.Voxels, 3);
            var cell = new MS05.VoxelCell
            {
                a = grid.Voxels[0], b = grid.Voxels[1], c = grid.Voxels[2], d = grid.Voxels[3],
                sharpFeatureLimit = Mathf.Cos(135f * Mathf.Deg2Rad), parallelLimit = Mathf.Cos(5f * Mathf.Deg2Rad),
            };
            Vector2 n2 = new Vector2(Mathf.Cos(40f * Mathf.Deg2Rad), Mathf.Sin(40f * Mathf.Deg2Rad));
            Vector2 tip = MS05.VoxelCell.GetIntersection(new Vector2(0.5f, 0.25f), Vector2.left, new Vector2(0.75f, 0.35f), n2);
            Assert.That(tip.x, Is.EqualTo(0.5f).Within(1e-5f));
            Assert.That(tip.y, Is.EqualTo(0.35f + 0.25f * n2.x / n2.y).Within(1e-5f));

            MS05.FeaturePoint se = cell.CheckedFeatureSE;
            Assert.That(se.exists, Is.True, "Seen from B both normals point outward: a 40° wedge is sharp");
            Assert.That(Vector2.Distance(se.position, tip), Is.LessThan(1e-5f));

            // The same test with c in place of d (the typo) would not flip b.yNormal and miss the corner.
            bool flipWithC = (cell.b.state < cell.a.state) == (cell.b.state < cell.c.state);
            Vector2 wrongN2 = flipWithC ? cell.b.yNormal : -cell.b.yNormal;
            Assert.That(cell.IsSharpFeature(cell.a.xNormal, wrongN2), Is.False, "Comparing b with c loses the sharp corner");
            Assert.That(cell.IsSharpFeature(cell.a.xNormal, -cell.b.yNormal), Is.True);

            // FeatureNSE averages the checked features that exist: only SE here (NS is straight, NE is 140°).
            Assert.That(cell.CheckedFeatureNS.exists, Is.False);
            Assert.That(cell.CheckedFeatureNE.exists, Is.False);
            MS05.FeaturePoint nse = cell.FeatureNSE;
            Assert.That(nse.exists, Is.True);
            Assert.That(Vector2.Distance(nse.position, tip), Is.LessThan(1e-5f));
            var average = MS05.FeaturePoint.Average(
                new MS05.FeaturePoint { position = new Vector2(0.3f, 0.3f), exists = true },
                new MS05.FeaturePoint { position = new Vector2(9f, 9f), exists = false },
                new MS05.FeaturePoint { position = new Vector2(0.5f, 0.7f), exists = true });
            Assert.That(average.exists, Is.True);
            Assert.That(Vector2.Distance(average.position, new Vector2(0.4f, 0.5f)), Is.LessThan(1e-6f));
            Assert.That(MS05.FeaturePoint.Average(default, default, default, default).exists, Is.False);

            // Triangulated: 0102 = AC pentagon (state 1), B quad (state 2), D quad (state 3), all through the tip.
            grid.Triangulate();
            Assert.That(MS05.VoxelGrid.PatternOf(1, 2, 1, 3), Is.EqualTo("0102"));
            float a1 = SurfaceArea(grid.SurfaceMesh(1)), a2 = SurfaceArea(grid.SurfaceMesh(2)), a3 = SurfaceArea(grid.SurfaceMesh(3));
            Assert.That(a1 + a2 + a3, Is.EqualTo(0.25f).Within(1e-5f), "Three colors tile the cell");
            Assert.That(a1, Is.EqualTo(0.125f).Within(1e-5f), "State 1 keeps the left half");
            float wedge = 0.5f * 0.25f * (tip.y - 0.25f) + 0.5f * 0.25f * 0.1f;
            Assert.That(a2, Is.EqualTo(wedge).Within(1e-5f), "B: the wedge up to the sharp tip");
            for (int m = 1; m <= 3; m++)
            {
                AssertClockwise(grid.SurfaceMesh(m), $"0102 state {m}");
                Assert.That(grid.SurfaceMesh(m).vertices.Count(p => Vector2.Distance(p, tip) < 1e-5f), Is.EqualTo(1), $"state {m} uses the tip");
                Assert.That(grid.WallMesh(m).vertexCount, Is.EqualTo(0), "No empty corner, no wall");
            }

            // With D empty, the outline around D is split into two half walls that meet at the tip.
            MS05.VoxelGrid open = CreateCell("MS05 Checked SE Open");
            PaintWedge(open.Voxels, 0);
            open.Triangulate();
            Assert.That(MS05.VoxelGrid.PatternOf(1, 2, 1, 0), Is.EqualTo("0102"));
            var wall1 = WallSegments(open.WallMesh(1));
            var wall2 = WallSegments(open.WallMesh(2));
            Assert.That(wall1.Count, Is.EqualTo(1), "State 1: AddFromCD, from the C-D crossing to the tip");
            Assert.That(wall2.Count, Is.EqualTo(1), "State 2: AddToBD, from the tip to the B-D crossing");
            Assert.That(Vector2.Distance(wall1[0].from, new Vector2(0.5f, 0.75f)), Is.LessThan(1e-5f));
            Assert.That(Vector2.Distance(wall1[0].to, tip), Is.LessThan(1e-5f));
            Assert.That(Vector2.Distance(wall2[0].from, tip), Is.LessThan(1e-5f));
            Assert.That(Vector2.Distance(wall2[0].to, new Vector2(0.75f, 0.35f)), Is.LessThan(1e-5f));
            Assert.That(wall1[0].normal, Is.EqualTo(Vector2.right));
            Assert.That(Vector2.Distance(wall2[0].normal, n2), Is.LessThan(1e-5f));
            AssertWallFacesOutward(open.WallMesh(1), "half wall 1");
            AssertWallFacesOutward(open.WallMesh(2), "half wall 2");
            Assert.That(open.WallMesh(3).vertexCount, Is.EqualTo(0));
        }

        // A thin diagonal band whose two outlines are 3° apart. Inside: (p - c) . n < w for both normals.
        static void PaintBand(MS05.VoxelGrid grid, int fill, int other, Vector2 c, float w, Vector2 n1, Vector2 n2)
        {
            bool Inside(Vector2 p) => Vector2.Dot(p - c, n1) < w && Vector2.Dot(p - c, n2) < w;
            MS05.Voxel[] voxels = grid.Voxels;
            int r = grid.resolution;
            foreach (var v in voxels)
            {
                v.state = Inside(v.position) ? fill : other;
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
                    // n points out of the band: from the band state toward the other one. Store high -> low.
                    Vector2 stored = fill > other ? n : -n;
                    if (horizontal) { min.xEdge = p.x; min.xNormal = stored; }
                    else { min.yEdge = p.y; min.yNormal = stored; }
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

        static Vector2 Rotate(Vector2 v, float degrees)
        {
            float rad = degrees * Mathf.Deg2Rad, cos = Mathf.Cos(rad), sin = Mathf.Sin(rad);
            return new Vector2(v.x * cos - v.y * sin, v.x * sin + v.y * cos);
        }

        [Test]
        public void MS05_IsParallelが平行線に近い円弧の橋渡しを切り替える()
        {
            Vector2 n1 = Rotate(new Vector2(1f, -1f).normalized, 1.5f);
            Vector2 n2 = Rotate(new Vector2(-1f, 1f).normalized, -1.5f);
            Vector2 center = new Vector2(0.5f, 0.5f);
            // Just beside the diagonal, on the B side: inside the band, but outside A's and D's corners.
            var q = new Vector2(0.53f, 0.47f);

            foreach (int other in new[] { 0, 3 })
            {
                MS05.VoxelGrid cell = CreateCell($"MS05 Band over {other}", 3, 5f);
                PaintBand(cell, 1, other, center, 0.08f, n1, n2);
                MS05.Voxel[] v = cell.Voxels;
                Assert.That(new[] { v[0].state, v[1].state, v[2].state, v[3].state }, Is.EqualTo(new[] { 1, other, other, 1 }));
                Assert.That(v.All(x => x.xEdge == float.MinValue || x.xNormal.sqrMagnitude > 0.99f), Is.True);

                // The sides are 3° apart: never a sharp corner (their tangents meet far outside the cell), but
                // within the 5° parallel limit.
                var probe = new MS05.VoxelCell { a = v[0], b = v[1], c = v[2], d = v[3],
                    sharpFeatureLimit = Mathf.Cos(135f * Mathf.Deg2Rad), parallelLimit = Mathf.Cos(5f * Mathf.Deg2Rad) };
                Assert.That(probe.FeatureSW.exists || probe.FeatureNE.exists, Is.False);
                Assert.That(probe.IsParallel(v[0].xNormal, v[0].yNormal, true), Is.True);
                Assert.That(probe.HasConnectionAD(probe.FeatureSW, probe.FeatureNE), Is.True);
                probe.parallelLimit = Mathf.Cos(0f);
                Assert.That(probe.HasConnectionAD(probe.FeatureSW, probe.FeatureNE), Is.False);
                probe.parallelLimit = Mathf.Cos(2f * Mathf.Deg2Rad);
                Assert.That(probe.HasConnectionAD(probe.FeatureSW, probe.FeatureNE), Is.False, "3° > 2°: not parallel enough");

                // 5°: one band from A to D through the center. 0°: the band is pinched into two corners.
                Assert.That(InsideSurface(cell.SurfaceMesh(1), q), Is.True, $"over {other}: bridged at 5°");
                float bridged = SurfaceArea(cell.SurfaceMesh(1));
                cell.SetMaxParallelAngle(0f);
                Assert.That(cell.maxParallelAngle, Is.EqualTo(0f));
                Assert.That(InsideSurface(cell.SurfaceMesh(1), q), Is.False, $"over {other}: pinched at 0°");
                float pinched = SurfaceArea(cell.SurfaceMesh(1));
                Assert.That(bridged - pinched, Is.GreaterThan(0.02f));
                AssertClockwise(cell.SurfaceMesh(1), "pinched");

                if (other == 0)
                {
                    // Pinched over empty space: two separate corner walls. Bridged: two long walls along the band.
                    Assert.That(WallSegments(cell.WallMesh(1)).Count, Is.EqualTo(2));
                    AssertWallFacesOutward(cell.WallMesh(1), "pinched band", compareNormals: false);
                    AssertFacesAwayFrom(cell.WallMesh(1), new[] { cell.Voxels[0].position, cell.Voxels[3].position }, "pinched band");
                    cell.SetMaxParallelAngle(5f);
                    var bridgedWalls = WallSegments(cell.WallMesh(1));
                    Assert.That(bridgedWalls.Count, Is.EqualTo(2));
                    foreach (var s in bridgedWalls)
                    {
                        Vector2 direction = (s.to - s.from).normalized;
                        Assert.That(Mathf.Abs(Vector2.Dot(direction, new Vector2(1f, 1f).normalized)), Is.GreaterThan(0.99f),
                            "Bridged walls run along the band");
                    }
                    AssertWallFacesOutward(cell.WallMesh(1), "bridged band");
                }
                else
                {
                    // Over another color the pinched corners meet the other color in one joined point.
                    Assert.That(InsideSurface(cell.SurfaceMesh(3), q), Is.True, "Pinched: B's color reaches the diagonal");
                    Assert.That(SurfaceArea(cell.SurfaceMesh(1)) + SurfaceArea(cell.SurfaceMesh(3)), Is.EqualTo(0.25f).Within(1e-5f));
                    cell.SetMaxParallelAngle(5f);
                    Assert.That(InsideSurface(cell.SurfaceMesh(3), q), Is.False, "Bridged: the band separates B and C");
                    Assert.That(SurfaceArea(cell.SurfaceMesh(1)) + SurfaceArea(cell.SurfaceMesh(3)), Is.EqualTo(0.25f).Within(1e-5f));
                    Assert.That(cell.WallMesh(1).vertexCount + cell.WallMesh(3).vertexCount, Is.EqualTo(0));
                }
            }

            // Over a larger grid the band crosses several diagonal cells; each one switches with the angle.
            var big = Child("MS05 Long Band").AddComponent<MS05.VoxelGrid>();
            big.Initialize(6, 1.5f, 135f, 5f, 0.25f);
            PaintBand(big, 2, 0, new Vector2(0.75f, 0.75f), 0.085f, n1, n2);
            var diagonal = Enumerable.Range(0, 5).Select(k => new Vector2((k + 1) * 0.25f, (k + 1) * 0.25f)).ToArray();
            Assert.That(diagonal.All(p => InsideSurface(big.SurfaceMesh(2), p)), Is.True, "Bridged at every diagonal cell center");
            big.SetMaxParallelAngle(0f);
            Assert.That(diagonal.Count(p => InsideSurface(big.SurfaceMesh(2), p)), Is.EqualTo(0), "Pinched at every diagonal cell center");
        }

        [Test]
        public void MS05_異色隣接の半分壁AddHalfSectionと法線維持を検証する()
        {
            // a = 1, b = 2, c = 0, d = 0: the walls run AC -> P (state 1) and P -> BD (state 2), none on the 1 | 2 seam.
            MS05.VoxelGrid cell = CreateCell("MS05 Half Walls");
            Stamp(cell, new MS05.VoxelStencil(), 1, 0.45f, new Vector2(0f, 0f));
            Stamp(cell, new MS05.VoxelStencil(), 2, 0.45f, new Vector2(1f, 0f));
            MS05.Voxel[] v = cell.Voxels;
            Assert.That(new[] { v[0].state, v[1].state, v[2].state, v[3].state }, Is.EqualTo(new[] { 1, 2, 0, 0 }));
            Assert.That(v[0].xEdge, Is.EqualTo(0.45f).Within(1e-6f), "The first crossing is kept");
            Assert.That(v[0].xNormal, Is.EqualTo(Vector2.left), "and now points from 2 toward 1");
            Assert.That(v[0].yNormal, Is.EqualTo(Vector2.up));
            Assert.That(v[1].yNormal, Is.EqualTo(Vector2.up));

            var p = new Vector2(0.45f, 0.45f);
            var wall1 = WallSegments(cell.WallMesh(1));
            var wall2 = WallSegments(cell.WallMesh(2));
            Assert.That(wall1.Count, Is.EqualTo(1));
            Assert.That(wall2.Count, Is.EqualTo(1));
            Assert.That(Vector2.Distance(wall1[0].from, new Vector2(0.25f, 0.45f)), Is.LessThan(1e-5f), "AddFromAC starts at the A-C crossing");
            Assert.That(Vector2.Distance(wall1[0].to, p), Is.LessThan(1e-5f), "and stops at the junction");
            Assert.That(Vector2.Distance(wall2[0].from, p), Is.LessThan(1e-5f), "AddToBD starts at the junction");
            Assert.That(Vector2.Distance(wall2[0].to, new Vector2(0.75f, 0.45f)), Is.LessThan(1e-5f));
            Assert.That(wall1[0].normal, Is.EqualTo(Vector2.up), "AddPoint copies the A-C normal");
            Assert.That(wall2[0].normal, Is.EqualTo(Vector2.up), "AddPoint copies the B-D normal");
            Assert.That(cell.WallMesh(1).vertexCount + cell.WallMesh(2).vertexCount, Is.EqualTo(8), "Two half sections, 2 pairs each");
            foreach (var mesh in new[] { cell.WallMesh(1), cell.WallMesh(2) })
            {
                AssertWallFacesOutward(mesh, "half wall");
                Assert.That(mesh.vertices.All(q => Mathf.Abs(q.y - 0.45f) < 1e-5f), Is.True, "No wall on the vertical 1 | 2 seam");
            }
            Assert.That(SurfaceArea(cell.SurfaceMesh(1)), Is.EqualTo(0.04f).Within(1e-5f));
            Assert.That(SurfaceArea(cell.SurfaceMesh(2)), Is.EqualTo(0.06f).Within(1e-5f));

            // a = 1, b = 0, c = 2, d = 0 (pattern 0121): the same split on the right side, normals pointing +x.
            MS05.VoxelGrid side = CreateCell("MS05 Half Walls Vertical");
            Stamp(side, new MS05.VoxelStencil(), 1, 0.45f, new Vector2(0f, 0f));
            Stamp(side, new MS05.VoxelStencil(), 2, 0.45f, new Vector2(0f, 1f));
            MS05.Voxel[] s = side.Voxels;
            Assert.That(MS05.VoxelGrid.PatternOf(s[0].state, s[1].state, s[2].state, s[3].state), Is.EqualTo("0121"));
            var side1 = WallSegments(side.WallMesh(1));
            var side2 = WallSegments(side.WallMesh(2));
            Assert.That(side1.Count, Is.EqualTo(1));
            Assert.That(side2.Count, Is.EqualTo(1));
            Assert.That(Vector2.Distance(side1[0].from, p), Is.LessThan(1e-5f), "AddToAB: from the junction down to A-B");
            Assert.That(Vector2.Distance(side2[0].to, p), Is.LessThan(1e-5f), "AddFromCD: from C-D down to the junction");
            Assert.That(side1[0].normal, Is.EqualTo(Vector2.right));
            Assert.That(side2[0].normal, Is.EqualTo(Vector2.right));
            AssertWallFacesOutward(side.WallMesh(1), "vertical half wall 1");
            AssertWallFacesOutward(side.WallMesh(2), "vertical half wall 2");

            // Repainting 2 -> 0 merges the outline back into one full wall of state 1.
            Stamp(cell, new MS05.VoxelStencil(), 0, 0.45f, new Vector2(1f, 0f));
            Assert.That(v[0].xNormal, Is.EqualTo(Vector2.right), "Validate flips the kept crossing back");
            Assert.That(cell.WallMesh(2).vertexCount, Is.EqualTo(0));
            Assert.That(WallSegments(cell.WallMesh(1)).Count, Is.EqualTo(2), "Sharp corner: two sections through P");
            AssertWallFacesOutward(cell.WallMesh(1), "merged wall");
        }

        MS05.VoxelMap CreateMap(string name, int voxelResolution = 8)
        {
            GameObject go = Child(name);
            go.SetActive(false);
            var map = go.AddComponent<MS05.VoxelMap>();
            map.enabled = false;
            map.size = 2f;
            map.voxelResolution = voxelResolution;
            map.chunkResolution = 2;
            map.Initialize();
            go.SetActive(true);
            return map;
        }

        [Test]
        public void MS05_2x2チャンク境界をまたぐ3色重ね塗りでギャップと壁の連続性を保つ()
        {
            MS05.VoxelMap map = CreateMap("MS05 Seams");
            void Paint(MS05.VoxelStencil stencil, int fill, float radius, float x, float y)
            {
                stencil.Initialize(fill, radius);
                map.EditVoxels(new Vector3(x, y, 0f), stencil);
            }
            // Every stamp crosses the X seam, the Y seam or both (the map spans -1..1, seams at 0).
            Paint(new MS05.VoxelStencil(), 1, 0.52f, -0.18f, 0.12f);
            Paint(new MS05.VoxelStencil(), 2, 0.40f, 0.30f, 0.31f);
            Paint(new MS05.VoxelStencil(), 3, 0.33f, 0.07f, -0.30f);
            Paint(new MS05.VoxelStencil(), 0, 0.12f, -0.39f, 0.33f);

            Vector2 Origin(int k) => new Vector2(k % map.chunkResolution, k / map.chunkResolution) * map.ChunkSize;
            var all = new List<(Mesh mesh, int state, Vector2 origin)>();
            for (int k = 0; k < map.Chunks.Length; k++)
            for (int m = 1; m <= 3; m++)
            {
                all.Add((map.Chunks[k].SurfaceMesh(m), m, Origin(k)));
                AssertClockwise(map.Chunks[k].SurfaceMesh(m), $"chunk {k} state {m}");
            }
            for (int m = 1; m <= 3; m++) Assert.That(map.SurfaceTriangleCount(m), Is.GreaterThan(0), $"state {m} painted");

            int StateAt(Vector2 p)
            {
                int found = 0, count = 0;
                foreach (var entry in all)
                {
                    if (InsideSurface(entry.mesh, p, entry.origin, -1e-7f)) { found = entry.state; count++; }
                }
                Assert.That(count, Is.LessThanOrEqualTo(1), $"Surfaces overlap at {p}");
                return found;
            }

            // Sample points around both seams (map coordinates 0..2, seams at 1): no gaps and no overlaps.
            Vector2 C(float x, float y) => new Vector2(x + 1f, y + 1f);
            // The gap column (x between -0.0625 and 0.0625) and the gap row are built by the left / lower chunks.
            Assert.That(StateAt(C(-0.02f, 0.30f)), Is.EqualTo(2), "2 left of the X seam");
            Assert.That(StateAt(C(0.03f, 0.30f)), Is.EqualTo(2), "2 right of the X seam");
            Assert.That(StateAt(C(-0.45f, 0.02f)), Is.EqualTo(1), "1 above the Y seam");
            Assert.That(StateAt(C(-0.45f, -0.03f)), Is.EqualTo(1), "1 below the Y seam");
            Assert.That(StateAt(C(0.20f, -0.03f)), Is.EqualTo(3), "3 below the Y seam");
            Assert.That(StateAt(C(0.20f, 0.02f)), Is.EqualTo(3), "3 reaches over the Y seam to its crossing at 0.03");
            Assert.That(StateAt(C(0.20f, 0.06f)), Is.EqualTo(2), "2 above that crossing");
            Assert.That(StateAt(C(-0.39f, 0.33f)), Is.EqualTo(0), "The courtyard is empty");
            Assert.That(StateAt(C(0.85f, -0.85f)), Is.EqualTo(0), "Unpainted corner");
            for (float y = -0.95f; y < 1f; y += 0.0517f)
            for (float x = -0.95f; x < 1f; x += 0.0517f)
            {
                StateAt(C(x, y));
            }

            // All wall pieces of all colors together form closed loops, each facing empty space.
            var degree = new Dictionary<(int, int), int>();
            int pieces = 0;
            for (int k = 0; k < map.Chunks.Length; k++)
            for (int m = 1; m <= 3; m++)
            {
                AssertWallFacesOutward(map.Chunks[k].WallMesh(m), $"chunk {k} wall {m}");
                foreach (var s in WallSegments(map.Chunks[k].WallMesh(m), Origin(k)))
                {
                    if (Vector2.Distance(s.from, s.to) < 1e-6f) continue;
                    pieces++;
                    foreach (Vector2 q in new[] { s.from, s.to })
                    {
                        var key = (Mathf.RoundToInt(q.x * 10000f), Mathf.RoundToInt(q.y * 10000f));
                        degree[key] = degree.TryGetValue(key, out int d) ? d + 1 : 1;
                    }
                    Vector2 direction = (s.to - s.from).normalized;
                    var outward = new Vector2(-direction.y, direction.x);
                    Vector2 middle = (s.from + s.to) * 0.5f;
                    Assert.That(StateAt(middle + outward * 0.01f), Is.EqualTo(0), $"Wall {m} at {middle} faces empty space");
                    Assert.That(StateAt(middle - outward * 0.01f), Is.EqualTo(m), $"Wall {m} at {middle} backs its own color");
                }
            }
            Assert.That(pieces, Is.GreaterThan(12));
            foreach (var entry in degree)
            {
                Assert.That(entry.Value, Is.EqualTo(2), $"Open wall end at {entry.Key}");
            }

            // Erasing everything leaves no surface and no wall in any chunk or color.
            Paint(new MS05.VoxelStencil(), 0, 3f, 0f, 0f);
            Assert.That(map.TotalTriangleCount(), Is.EqualTo(0));
            Assert.That(map.TotalVertexCount(), Is.EqualTo(0));
        }

        static float MaxWallZ(MS05.VoxelMap map) =>
            Enumerable.Range(1, map.FillTypeCount).SelectMany(m => map.WallMeshes(m)).SelectMany(w => w.vertices)
                .DefaultIfEmpty(Vector3.zero).Max(p => p.z);

        [UnityTest]
        public IEnumerator MS05_再生中の設定変更検知とクランプ同期および外部マテリアル保護を検証する()
        {
            // Out-of-range values are clamped by the map and synced back to the root component on Build.
            var scene = MS05.MarchingSquares05Scene.Create(1f, 2, 1, 200f, 120f, -1f, false);
            owner = scene.gameObject;
            Assert.That(scene.Map.maxFeatureAngle, Is.EqualTo(180f));
            Assert.That(scene.Map.maxParallelAngle, Is.EqualTo(90f));
            Assert.That(scene.Map.wallDepth, Is.EqualTo(0.01f));
            Assert.That(scene.maxFeatureAngle, Is.EqualTo(180f));
            Assert.That(scene.maxParallelAngle, Is.EqualTo(90f));
            Assert.That(scene.wallDepth, Is.EqualTo(0.01f));
            Assert.That(scene.Map.Chunks[0].maxParallelAngle, Is.EqualTo(90f));
            Assert.That(scene.Map.FillTypeCount, Is.EqualTo(3));

            // A square on corner A gives a sharp wall corner: 2 sections, 4 triangles.
            var stamp = new MS05.VoxelStencil();
            stamp.Initialize(2, 0.2f);
            scene.Map.EditVoxels(new Vector3(-0.25f, -0.25f, 0f), stamp);
            yield return null;
            Assert.That(scene.maxFeatureAngle, Is.EqualTo(180f), "Synced values are not re-forwarded every frame");
            scene.maxFeatureAngle = 135f;
            scene.maxParallelAngle = 7f;
            scene.wallDepth = 0.4f;
            yield return null;
            Assert.That(scene.Map.maxFeatureAngle, Is.EqualTo(135f), "Scene.Update forwards maxFeatureAngle");
            Assert.That(scene.Map.maxParallelAngle, Is.EqualTo(7f), "Scene.Update forwards maxParallelAngle");
            Assert.That(scene.Map.Chunks[0].maxParallelAngle, Is.EqualTo(7f));
            Assert.That(scene.Map.Chunks[0].ParallelLimit, Is.EqualTo(Mathf.Cos(7f * Mathf.Deg2Rad)).Within(1e-6f));
            Assert.That(scene.Map.wallDepth, Is.EqualTo(0.4f));
            Assert.That(MaxWallZ(scene.Map), Is.EqualTo(0.4f).Within(1e-6f));
            Assert.That(scene.Map.WallTriangleCount(2), Is.EqualTo(4));

            scene.maxParallelAngle = -5f;
            scene.wallDepth = -2f;
            scene.maxFeatureAngle = 60f;
            yield return null;
            Assert.That(scene.Map.maxParallelAngle, Is.EqualTo(0f));
            Assert.That(scene.maxParallelAngle, Is.EqualTo(0f), "Forwarded values are clamped and synced back");
            Assert.That(scene.wallDepth, Is.EqualTo(0.01f));
            Assert.That(scene.Map.WallTriangleCount(2), Is.EqualTo(2), "60°: clipped corner, one section");

            // Inspector-style edits on the child map are picked up by VoxelMap.Update.
            scene.Map.maxParallelAngle = 12f;
            scene.Map.wallDepth = 0.3f;
            scene.Map.maxFeatureAngle = 135f;
            yield return null;
            yield return null;
            Assert.That(scene.Map.Chunks[0].maxParallelAngle, Is.EqualTo(12f));
            Assert.That(MaxWallZ(scene.Map), Is.EqualTo(0.3f).Within(1e-6f));
            Assert.That(scene.Map.maxParallelAngle, Is.EqualTo(12f), "A child edit is not overwritten by the scene");
            Assert.That(scene.Map.WallTriangleCount(2), Is.EqualTo(4));

            // External material pairs survive the map; the map's own default materials do not.
            var external = Enumerable.Range(0, 2).Select(k => new MS05.VoxelMaterials(
                new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = $"MS05 External Surface {k}" },
                new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = $"MS05 External Wall {k}" })).ToArray();
            try
            {
                GameObject go = Child("MS05 External Materials");
                go.SetActive(false);
                var map = go.AddComponent<MS05.VoxelMap>();
                map.size = 1f;
                map.voxelResolution = 2;
                map.chunkResolution = 1;
                map.materials = external;
                map.fillTypeIndex = 3;
                map.Initialize();
                go.SetActive(true);
                Assert.That(map.FillTypeCount, Is.EqualTo(2), "Two material pairs: states 1 and 2");
                Assert.That(map.fillTypeIndex, Is.EqualTo(2), "The fill index is clamped to the materials");
                Assert.That(map.Chunks[0].FillTypeCount, Is.EqualTo(2));
                Assert.That(map.Chunks[0].Surface(2).GetComponent<MeshRenderer>().sharedMaterial, Is.SameAs(external[1].surfaceMaterial));
                Assert.That(map.Chunks[0].Wall(1).GetComponent<MeshRenderer>().sharedMaterial, Is.SameAs(external[0].wallMaterial));
                var outOfRange = new MS05.VoxelStencil();
                outOfRange.Initialize(3, 0.6f);
                LogAssert.Expect(LogType.Warning, "Fill type 3 has no material pair (0..2).");
                map.EditVoxels(Vector3.zero, outOfRange);
                Assert.That(map.Chunks[0].Voxels.All(x => x.state == 0), Is.True, "No state without a renderer is painted");
                Object.DestroyImmediate(map);
                Assert.That(external.All(p => p.surfaceMaterial != null && p.wallMaterial != null), Is.True, "External materials survive");

                GameObject ownedObject = Child("MS05 Owned Materials");
                ownedObject.SetActive(false);
                var ownedMap = ownedObject.AddComponent<MS05.VoxelMap>();
                ownedMap.size = 1f;
                ownedMap.voxelResolution = 2;
                ownedMap.chunkResolution = 1;
                ownedMap.Initialize();
                ownedObject.SetActive(true);
                Material[] owned = ownedMap.materials.SelectMany(p => new[] { p.surfaceMaterial, p.wallMaterial }).ToArray();
                Assert.That(owned.Length, Is.EqualTo(6));
                Assert.That(owned.All(m => m != null), Is.True);
                ownedMap.materials = external;
                Object.DestroyImmediate(ownedMap);
                Assert.That(owned.All(m => m == null), Is.True, "Generated materials are destroyed");
                Assert.That(external.All(p => p.surfaceMaterial != null && p.wallMaterial != null), Is.True, "Replacement materials survive");
            }
            finally
            {
                foreach (var pair in external)
                {
                    Object.DestroyImmediate(pair.surfaceMaterial);
                    Object.DestroyImmediate(pair.wallMaterial);
                }
            }
        }

        static Color[] ReadTarget(RenderTexture target, Texture2D image)
        {
            RenderTexture previous = RenderTexture.active;
            try
            {
                RenderTexture.active = target;
                image.ReadPixels(new Rect(0, 0, target.width, target.height), 0, 0);
                image.Apply();
            }
            finally { RenderTexture.active = previous; }
            return image.GetPixels();
        }

        [UnityTest]
        public IEnumerator MS05_Mouse入力の多色編集とURP斜め実描画で3色と壁と背景を識別できる()
        {
            var scene = MS05.MarchingSquares05Scene.Create(2f, 10, 2, 135f, 5f, 0.25f, false);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            scene.Map.radiusIndex = 2;
            scene.Map.stencilType = MS05.VoxelMap.StencilType.Square;
            Assert.That(scene.ViewCamera.orthographic, Is.False);

            var mouse = InputSystem.AddDevice<Mouse>();
            yield return null;
            Physics.SyncTransforms();

            // Click three colors side by side across the seams, then erase a hole in the middle one.
            var clicks = new[] { (fill: 1, world: new Vector3(-0.34f, 0.10f, 0f)), (fill: 2, world: new Vector3(0.10f, 0.12f, 0f)),
                (fill: 3, world: new Vector3(-0.10f, -0.34f, 0f)), (fill: 0, world: new Vector3(0.14f, 0.16f, 0f)) };
            foreach (var click in clicks)
            {
                scene.Map.fillTypeIndex = click.fill;
                if (click.fill == 0) scene.Map.radiusIndex = 0;
                Vector2 screen = scene.ViewCamera.WorldToScreenPoint(click.world);
                Set(mouse.position, screen);
                Press(mouse.leftButton);
                yield return null;
                Assert.That(Mouse.current.leftButton.isPressed, Is.True);
                scene.Map.HandleInput();
                Release(mouse.leftButton);
                yield return null;
            }
            for (int m = 1; m <= 3; m++)
            {
                Assert.That(scene.Map.SurfaceTriangleCount(m), Is.GreaterThan(0), $"Color {m} was painted by the mouse");
                Assert.That(scene.Map.WallTriangleCount(m), Is.GreaterThan(0), $"Color {m} borders empty space");
            }
            // The erased hole: the voxel nearest the last click is empty and surrounded by walls of color 2.
            MS05.VoxelGrid hit = scene.Map.Chunks[3];
            Vector3 local = hit.transform.InverseTransformPoint(clicks[3].world);
            MS05.Voxel nearest = hit.Voxels.OrderBy(v => Vector2.Distance(v.position, local)).First();
            Assert.That(nearest.state, Is.EqualTo(0));

            // Real URP rendering from the angled camera, with the demo scene.
            Object.DestroyImmediate(owner);
            scene = MS05.MarchingSquares05Scene.Create(2f, 10, 2, 135f, 5f, 0.25f, true);
            owner = scene.gameObject;
            scene.Map.enabled = false;

            var target = new RenderTexture(256, 208, 24);
            var image = new Texture2D(256, 208, TextureFormat.RGB24, false);
            scene.ViewCamera.targetTexture = target;
            try
            {
                foreach (var pair in scene.Map.materials)
                {
                    Assert.That(pair.surfaceMaterial.shader.isSupported, Is.True);
                    Assert.That(pair.wallMaterial.shader.isSupported, Is.True);
                }
                for (int frame = 0; frame < 5; frame++) yield return null;
                Color[] withWalls = ReadTarget(target, image);

                Color bg = scene.ViewCamera.backgroundColor;
                int teal = withWalls.Count(p => p.g - p.r > 0.15f && p.b - p.r > 0.15f && p.b > p.g - 0.05f);
                int coral = withWalls.Count(p => p.r - p.g > 0.15f && p.r - p.b > 0.2f);
                int emerald = withWalls.Count(p => p.g - p.r > 0.15f && p.g - p.b > 0.12f);
                int background = withWalls.Count(p =>
                    Mathf.Abs(p.r - bg.r) < 0.05f && Mathf.Abs(p.g - bg.g) < 0.05f && Mathf.Abs(p.b - bg.b) < 0.05f);
                Assert.That(teal, Is.GreaterThan(600), "Teal (state 1)");
                Assert.That(coral, Is.GreaterThan(600), "Coral (state 2)");
                Assert.That(emerald, Is.GreaterThan(400), "Emerald (state 3)");
                Assert.That(background, Is.GreaterThan(5000), "Background");

                // Hide every wall renderer: the pixels that change are the lit walls.
                var walls = scene.Map.Chunks.SelectMany(c => Enumerable.Range(1, 3).Select(m => c.Wall(m).GetComponent<MeshRenderer>())).ToArray();
                foreach (var wall in walls) wall.enabled = false;
                for (int frame = 0; frame < 3; frame++) yield return null;
                Color[] withoutWalls = ReadTarget(target, image);
                int wallPixels = 0;
                for (int i = 0; i < withWalls.Length; i++)
                {
                    Color a = withWalls[i], b = withoutWalls[i];
                    if (Mathf.Abs(a.r - b.r) + Mathf.Abs(a.g - b.g) + Mathf.Abs(a.b - b.b) > 0.1f) wallPixels++;
                }
                Assert.That(wallPixels, Is.GreaterThan(300), "Lit walls are visible");
                foreach (var wall in walls) wall.enabled = true;
            }
            finally
            {
                scene.ViewCamera.targetTexture = null;
                Object.DestroyImmediate(target);
                Object.DestroyImmediate(image);
            }
        }
    }
}
