using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using MS03 = CSharpLearn.MarchingSquares.StayingSharp;

namespace UnityVerify
{
    public sealed class MarchingSquares03Tests : InputTestFixture
    {
        GameObject owner;

        [TearDown]
        public override void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            base.TearDown();
        }

        // A single cell: A (0.25, 0.25), B (0.75, 0.25), C (0.25, 0.75), D (0.75, 0.75).
        MS03.VoxelGrid CreateCell(string name, float maxFeatureAngle = 135f)
        {
            var go = new GameObject(name);
            if (owner == null) owner = go;
            else go.transform.SetParent(owner.transform, false);
            var grid = go.AddComponent<MS03.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(2, 1f, maxFeatureAngle);
            return grid;
        }

        static void Stamp(MS03.VoxelGrid grid, MS03.VoxelStencil stencil, bool fill, float radius, float x, float y)
        {
            stencil.Initialize(fill, radius);
            stencil.SetCenter(x, y);
            grid.Apply(stencil);
        }

        static void AssertNegativeZ(Mesh mesh)
        {
            Vector3[] verts = mesh.vertices;
            int[] tris = mesh.triangles;
            for (int i = 0; i < tris.Length; i += 3)
            {
                Vector3 cross = Vector3.Cross(verts[tris[i + 1]] - verts[tris[i]], verts[tris[i + 2]] - verts[tris[i]]);
                Assert.That(cross.z, Is.LessThan(0f), $"Triangle {i / 3} must face -Z: {verts[tris[i]]} {verts[tris[i + 1]]} {verts[tris[i + 2]]}");
            }
        }

        static float Area(Mesh mesh)
        {
            Vector3[] verts = mesh.vertices;
            int[] tris = mesh.triangles;
            float area = 0f;
            for (int i = 0; i < tris.Length; i += 3)
            {
                area += -Vector3.Cross(verts[tris[i + 1]] - verts[tris[i]], verts[tris[i + 2]] - verts[tris[i]]).z * 0.5f;
            }
            return area;
        }

        static bool HasVertex(Mesh mesh, Vector2 point, float tolerance = 0.0001f) =>
            mesh.vertices.Any(v => Vector2.Distance(new Vector2(v.x, v.y), point) < tolerance);

        [Test]
        public void MS03_四角形と円形ステンシルがエルミート法線を向きに合わせて記録する()
        {
            owner = new GameObject("MS03 Normals");
            var grid = owner.AddComponent<MS03.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(8, 1f);

            // Filled square: XStart 0.27, XEnd 0.69, YStart 0.31, YEnd 0.73.
            var square = new MS03.VoxelStencil();
            Stamp(grid, square, true, 0.21f, 0.48f, 0.52f);
            // Square hole: XStart 0.38, XEnd 0.58, YStart 0.42, YEnd 0.62.
            var hole = new MS03.VoxelStencil();
            Stamp(grid, hole, false, 0.10f, 0.48f, 0.52f);

            int checkedX = 0, checkedY = 0;
            foreach (MS03.Voxel v in grid.Voxels)
            {
                if (v.xEdge != float.MinValue)
                {
                    checkedX++;
                    Vector2 expected =
                        Mathf.Abs(v.xEdge - 0.27f) < 1e-4f ? Vector2.left :
                        Mathf.Abs(v.xEdge - 0.69f) < 1e-4f ? Vector2.right :
                        Mathf.Abs(v.xEdge - 0.38f) < 1e-4f ? Vector2.right :
                        Mathf.Abs(v.xEdge - 0.58f) < 1e-4f ? Vector2.left : Vector2.zero;
                    Assert.That(expected, Is.Not.EqualTo(Vector2.zero), $"Unexpected xEdge {v.xEdge}");
                    Assert.That(Vector2.Distance(v.xNormal, expected), Is.LessThan(1e-5f), $"xNormal at xEdge {v.xEdge}");
                }
                else
                {
                    Assert.That(v.xNormal, Is.EqualTo(Vector2.zero));
                }
                if (v.yEdge != float.MinValue)
                {
                    checkedY++;
                    Vector2 expected =
                        Mathf.Abs(v.yEdge - 0.31f) < 1e-4f ? Vector2.down :
                        Mathf.Abs(v.yEdge - 0.73f) < 1e-4f ? Vector2.up :
                        Mathf.Abs(v.yEdge - 0.42f) < 1e-4f ? Vector2.up :
                        Mathf.Abs(v.yEdge - 0.62f) < 1e-4f ? Vector2.down : Vector2.zero;
                    Assert.That(expected, Is.Not.EqualTo(Vector2.zero), $"Unexpected yEdge {v.yEdge}");
                    Assert.That(Vector2.Distance(v.yNormal, expected), Is.LessThan(1e-5f), $"yNormal at yEdge {v.yEdge}");
                }
                else
                {
                    Assert.That(v.yNormal, Is.EqualTo(Vector2.zero));
                }
            }
            Assert.That(checkedX, Is.GreaterThanOrEqualTo(12));
            Assert.That(checkedY, Is.GreaterThanOrEqualTo(12));

            // Circles: fill points outward, erase points toward the center.
            var circleObject = new GameObject("MS03 Circle Normals");
            circleObject.transform.SetParent(owner.transform, false);
            var circleGrid = circleObject.AddComponent<MS03.VoxelGrid>();
            circleGrid.showVoxelMarkers = false;
            circleGrid.Initialize(8, 1f);
            var center = new Vector2(0.47f, 0.53f);
            var fill = new MS03.VoxelStencilCircle();
            Stamp(circleGrid, fill, true, 0.36f, center.x, center.y);
            var erase = new MS03.VoxelStencilCircle();
            Stamp(circleGrid, erase, false, 0.17f, center.x, center.y);

            int outer = 0, inner = 0;
            foreach (MS03.Voxel v in circleGrid.Voxels)
            {
                if (v.xEdge != float.MinValue)
                {
                    Vector2 radial = (v.XEdgePoint - center).normalized;
                    bool isOuter = Vector2.Distance(v.XEdgePoint, center) > 0.26f;
                    if (isOuter) outer++; else inner++;
                    Assert.That(v.xNormal.magnitude, Is.EqualTo(1f).Within(1e-4f));
                    Assert.That(Vector2.Dot(v.xNormal, isOuter ? radial : -radial), Is.GreaterThan(0.9999f));
                }
                if (v.yEdge != float.MinValue)
                {
                    Vector2 radial = (v.YEdgePoint - center).normalized;
                    bool isOuter = Vector2.Distance(v.YEdgePoint, center) > 0.26f;
                    if (isOuter) outer++; else inner++;
                    Assert.That(v.yNormal.magnitude, Is.EqualTo(1f).Within(1e-4f));
                    Assert.That(Vector2.Dot(v.yNormal, isOuter ? radial : -radial), Is.GreaterThan(0.9999f));
                }
            }
            Assert.That(outer, Is.GreaterThanOrEqualTo(12));
            Assert.That(inner, Is.GreaterThanOrEqualTo(4));

            // Clearing everything resets both crossings and normals.
            var clear = new MS03.VoxelStencil();
            Stamp(circleGrid, clear, false, 2f, 0.5f, 0.5f);
            foreach (MS03.Voxel v in circleGrid.Voxels)
            {
                Assert.That(v.xEdge, Is.EqualTo(float.MinValue));
                Assert.That(v.yEdge, Is.EqualTo(float.MinValue));
                Assert.That(v.xNormal, Is.EqualTo(Vector2.zero));
                Assert.That(v.yNormal, Is.EqualTo(Vector2.zero));
            }
            Assert.That(circleGrid.Mesh.vertexCount, Is.EqualTo(0));
        }

        [Test]
        public void MS03_IsSharpFeatureが角度上限と平行辺を正しく判定する()
        {
            MS03.VoxelGrid grid = CreateCell("MS03 Sharp Feature");
            Assert.That(grid.SharpFeatureLimit, Is.EqualTo(Mathf.Cos(135f * Mathf.Deg2Rad)).Within(1e-6f));

            Vector2 Dir(float degrees) => new Vector2(Mathf.Cos(degrees * Mathf.Deg2Rad), Mathf.Sin(degrees * Mathf.Deg2Rad));

            // Normals 90 degrees apart: a right-angle corner (feature angle 90 <= 135) is sharp.
            Assert.That(grid.IsSharpFeature(Vector2.right, Vector2.up), Is.True);
            // Normals 30 degrees apart: a gentle 150 degree bend stays smooth.
            Assert.That(grid.IsSharpFeature(Dir(0f), Dir(30f)), Is.False);
            // Normals 60 degrees apart: a 120 degree corner is sharp.
            Assert.That(grid.IsSharpFeature(Dir(0f), Dir(60f)), Is.True);
            // Opposite normals (a zero-width spike) and almost opposite normals are rejected.
            Assert.That(grid.IsSharpFeature(Vector2.right, Vector2.left), Is.False);
            Assert.That(grid.IsSharpFeature(Vector2.right, new Vector2(-1f, 0.001f).normalized), Is.False);
            // Missing Hermite data never counts as a feature.
            Assert.That(grid.IsSharpFeature(Vector2.zero, Vector2.up), Is.False);

            // Lowering the limit to 90 degrees: the 120 degree corner is no longer sharp, a 60 degree one is.
            grid.SetMaxFeatureAngle(90f);
            Assert.That(grid.IsSharpFeature(Dir(0f), Dir(60f)), Is.False);
            Assert.That(grid.IsSharpFeature(Dir(0f), Dir(120f)), Is.True);

            // Tangent intersection, plus the parallel fallback without NaN or infinity.
            Vector2 corner = MS03.VoxelGrid.ComputeIntersection(new Vector2(0.6f, 0.25f), Vector2.right, new Vector2(0.25f, 0.7f), Vector2.up);
            Assert.That(Vector2.Distance(corner, new Vector2(0.6f, 0.7f)), Is.LessThan(1e-5f));
            foreach (Vector2 n2 in new[] { Vector2.up, new Vector2(1e-7f, 1f).normalized, Vector2.down })
            {
                Vector2 p = MS03.VoxelGrid.ComputeIntersection(new Vector2(0f, 0f), Vector2.up, new Vector2(1f, 0f), n2);
                Assert.That(float.IsNaN(p.x) || float.IsNaN(p.y) || float.IsInfinity(p.x) || float.IsInfinity(p.y), Is.False);
                Assert.That(Vector2.Distance(p, new Vector2(0.5f, 0f)), Is.LessThan(1e-4f));
            }

            // On a real cell: a square corner becomes a sharp quad at 135 degrees, a clipped triangle at 60 degrees.
            MS03.VoxelGrid cell = CreateCell("MS03 Sharp Limit Cell");
            Stamp(cell, new MS03.VoxelStencil(), true, 0.2f, 0.25f, 0.25f);
            Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(2));
            Assert.That(HasVertex(cell.Mesh, new Vector2(0.45f, 0.45f)), Is.True);
            cell.SetMaxFeatureAngle(60f);
            Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(1));
            Assert.That(HasVertex(cell.Mesh, new Vector2(0.45f, 0.45f)), Is.False);
            AssertNegativeZ(cell.Mesh);
        }

        [Test]
        public void MS03_1隅ケース1_2_4_8で鋭い角の四角形とセル境界クランプを検証する()
        {
            var corners = new[]
            {
                (center: new Vector2(0.25f, 0.25f), sharp: new Vector2(0.45f, 0.45f)),
                (center: new Vector2(0.75f, 0.25f), sharp: new Vector2(0.55f, 0.45f)),
                (center: new Vector2(0.25f, 0.75f), sharp: new Vector2(0.45f, 0.55f)),
                (center: new Vector2(0.75f, 0.75f), sharp: new Vector2(0.55f, 0.55f)),
            };
            foreach (var corner in corners)
            {
                MS03.VoxelGrid cell = CreateCell("MS03 One Corner");
                Stamp(cell, new MS03.VoxelStencil(), true, 0.2f, corner.center.x, corner.center.y);
                Mesh mesh = cell.Mesh;
                Assert.That(mesh.triangles.Length / 3, Is.EqualTo(2), $"Sharp quad at {corner.center}");
                Assert.That(mesh.vertexCount, Is.EqualTo(4));
                Assert.That(HasVertex(mesh, corner.sharp), Is.True, $"Sharp corner {corner.sharp}");
                Assert.That(Area(mesh), Is.EqualTo(0.04f).Within(1e-4f));
                AssertNegativeZ(mesh);
            }

            // Case 1 with tangents that meet beyond the cell: the point is clamped onto corner D.
            MS03.VoxelGrid clampCell = CreateCell("MS03 Clamp");
            MS03.Voxel[] v = clampCell.Voxels;
            v[0].state = true;
            v[0].xEdge = 0.5f;
            v[0].xNormal = new Vector2(1f, -0.7f).normalized;
            v[0].yEdge = 0.5f;
            v[0].yNormal = new Vector2(-0.7f, 1f).normalized;
            clampCell.Triangulate();
            Assert.That(clampCell.Mesh.triangles.Length / 3, Is.EqualTo(2));
            Assert.That(HasVertex(clampCell.Mesh, new Vector2(0.75f, 0.75f)), Is.True);
            AssertNegativeZ(clampCell.Mesh);

            // Points behind the corner are rejected, far points are clamped, for all four corners.
            MS03.Voxel min = v[0], max = v[3];
            Vector2 p = new Vector2(0.2f, 0.5f);
            Assert.That(MS03.VoxelGrid.ClampToCellMaxMax(ref p, min, max), Is.False);
            p = new Vector2(0.9f, 0.6f);
            Assert.That(MS03.VoxelGrid.ClampToCellMaxMax(ref p, min, max), Is.True);
            Assert.That(p, Is.EqualTo(new Vector2(0.75f, 0.6f)));
            p = new Vector2(0.8f, 0.5f);
            Assert.That(MS03.VoxelGrid.ClampToCellMinMax(ref p, min, max), Is.False);
            p = new Vector2(0.1f, 0.9f);
            Assert.That(MS03.VoxelGrid.ClampToCellMinMax(ref p, min, max), Is.True);
            Assert.That(p, Is.EqualTo(new Vector2(0.25f, 0.75f)));
            p = new Vector2(0.5f, 0.8f);
            Assert.That(MS03.VoxelGrid.ClampToCellMaxMin(ref p, min, max), Is.False);
            p = new Vector2(0.9f, 0.1f);
            Assert.That(MS03.VoxelGrid.ClampToCellMaxMin(ref p, min, max), Is.True);
            Assert.That(p, Is.EqualTo(new Vector2(0.75f, 0.25f)));
            p = new Vector2(0.5f, 0.75f);
            Assert.That(MS03.VoxelGrid.ClampToCellMinMin(ref p, min, max), Is.False);
            p = new Vector2(0.1f, 0.3f);
            Assert.That(MS03.VoxelGrid.ClampToCellMinMin(ref p, min, max), Is.True);
            Assert.That(p, Is.EqualTo(new Vector2(0.25f, 0.3f)));

            // Both axes, separately: each function rejects on its own corner's side of x and of y
            // (the edge itself counts as rejected) and clamps x and y independently on the far side.
            var axisCases = new (string name, Vector2 input, bool ok, Vector2 result)[]
            {
                ("MaxMax", new Vector2(0.5f, 0.2f), false, Vector2.zero), ("MaxMax", new Vector2(0.25f, 0.5f), false, Vector2.zero),
                ("MaxMax", new Vector2(0.5f, 0.9f), true, new Vector2(0.5f, 0.75f)),
                ("MinMax", new Vector2(0.5f, 0.2f), false, Vector2.zero), ("MinMax", new Vector2(0.75f, 0.5f), false, Vector2.zero),
                ("MinMax", new Vector2(0.1f, 0.5f), true, new Vector2(0.25f, 0.5f)), ("MinMax", new Vector2(0.5f, 0.9f), true, new Vector2(0.5f, 0.75f)),
                ("MaxMin", new Vector2(0.2f, 0.5f), false, Vector2.zero), ("MaxMin", new Vector2(0.5f, 0.75f), false, Vector2.zero),
                ("MaxMin", new Vector2(0.9f, 0.5f), true, new Vector2(0.75f, 0.5f)), ("MaxMin", new Vector2(0.5f, 0.1f), true, new Vector2(0.5f, 0.25f)),
                ("MinMin", new Vector2(0.8f, 0.5f), false, Vector2.zero), ("MinMin", new Vector2(0.5f, 0.75f), false, Vector2.zero),
                ("MinMin", new Vector2(0.5f, 0.1f), true, new Vector2(0.5f, 0.25f)), ("MinMin", new Vector2(0.1f, 0.1f), true, new Vector2(0.25f, 0.25f)),
            };
            foreach (var c in axisCases)
            {
                Vector2 q = c.input;
                bool ok = c.name == "MaxMax" ? MS03.VoxelGrid.ClampToCellMaxMax(ref q, min, max)
                    : c.name == "MinMax" ? MS03.VoxelGrid.ClampToCellMinMax(ref q, min, max)
                    : c.name == "MaxMin" ? MS03.VoxelGrid.ClampToCellMaxMin(ref q, min, max)
                    : MS03.VoxelGrid.ClampToCellMinMin(ref q, min, max);
                Assert.That(ok, Is.EqualTo(c.ok), $"ClampToCell{c.name} {c.input}");
                if (c.ok) Assert.That(Vector2.Distance(q, c.result), Is.LessThan(1e-6f), $"ClampToCell{c.name} {c.input} -> {q}");
            }

            // Cases 2, 4 and 8 mirror the case 1 setup: their tangents meet beyond the opposite corner, so
            // only the matching function (B: MinMax, C: MaxMin, D: MinMin) clamps the point onto that corner.
            // Swapping the functions of cases 2 and 4 would reject the point and leave a single triangle.
            var mirrored = new[]
            {
                (mask: 2, clamped: new Vector2(0.25f, 0.75f)),
                (mask: 4, clamped: new Vector2(0.75f, 0.25f)),
                (mask: 8, clamped: new Vector2(0.25f, 0.25f)),
            };
            foreach (var m in mirrored)
            {
                MS03.VoxelGrid cell = CreateCell("MS03 Clamp " + m.mask);
                MS03.Voxel[] w = cell.Voxels;
                for (int k = 0; k < 4; k++) w[k].state = (m.mask & (1 << k)) != 0;
                if (m.mask == 2)
                {
                    w[0].xEdge = 0.5f; w[0].xNormal = new Vector2(-1f, -0.7f).normalized;
                    w[1].yEdge = 0.5f; w[1].yNormal = new Vector2(0.7f, 1f).normalized;
                }
                else if (m.mask == 4)
                {
                    w[0].yEdge = 0.5f; w[0].yNormal = new Vector2(-0.7f, -1f).normalized;
                    w[2].xEdge = 0.5f; w[2].xNormal = new Vector2(1f, 0.7f).normalized;
                }
                else
                {
                    w[2].xEdge = 0.5f; w[2].xNormal = new Vector2(-1f, 0.7f).normalized;
                    w[1].yEdge = 0.5f; w[1].yNormal = new Vector2(0.7f, -1f).normalized;
                }
                cell.Triangulate();
                Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(2), $"Clamped sharp quad for case {m.mask}");
                Assert.That(HasVertex(cell.Mesh, m.clamped), Is.True, $"Case {m.mask} corner clamped to {m.clamped}");
                AssertNegativeZ(cell.Mesh);
            }
        }

        [Test]
        public void MS03_直線2隅と3隅ケースで五角形と六角形の鋭い特徴点を検証する()
        {
            float s = Mathf.Sqrt(0.5f);
            // Straight cases with a roof-shaped outline: (filled corners, crossing setup, sharp point).
            var straight = new[]
            {
                (mask: 3, left: true, right: true, bottom: false, top: false, n1: new Vector2(-s, s), n2: new Vector2(s, s), e1: 0.45f, e2: 0.45f, sharp: new Vector2(0.5f, 0.7f)),
                (mask: 5, left: false, right: false, bottom: true, top: true, n1: new Vector2(s, -s), n2: new Vector2(s, s), e1: 0.45f, e2: 0.45f, sharp: new Vector2(0.7f, 0.5f)),
                (mask: 10, left: false, right: false, bottom: true, top: true, n1: new Vector2(-s, -s), n2: new Vector2(-s, s), e1: 0.55f, e2: 0.55f, sharp: new Vector2(0.3f, 0.5f)),
                (mask: 12, left: true, right: true, bottom: false, top: false, n1: new Vector2(-s, -s), n2: new Vector2(s, -s), e1: 0.55f, e2: 0.55f, sharp: new Vector2(0.5f, 0.3f)),
            };
            foreach (var c in straight)
            {
                MS03.VoxelGrid cell = CreateCell("MS03 Straight " + c.mask);
                MS03.Voxel[] v = cell.Voxels;
                for (int k = 0; k < 4; k++) v[k].state = (c.mask & (1 << k)) != 0;
                if (c.left) { v[0].yEdge = c.e1; v[0].yNormal = c.n1; v[1].yEdge = c.e2; v[1].yNormal = c.n2; }
                if (c.bottom) { v[0].xEdge = c.e1; v[0].xNormal = c.n1; v[2].xEdge = c.e2; v[2].xNormal = c.n2; }
                cell.Triangulate();
                Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(3), $"Sharp pentagon for case {c.mask}");
                Assert.That(cell.Mesh.vertexCount, Is.EqualTo(5));
                Assert.That(HasVertex(cell.Mesh, c.sharp), Is.True, $"Peak {c.sharp} for case {c.mask}");
                AssertNegativeZ(cell.Mesh);

                // Without a feature (parallel normals) the same cell falls back to a straight quad.
                Vector2 flat = (c.n1 + c.n2).normalized;
                if (c.left) { v[0].yNormal = flat; v[1].yNormal = flat; }
                if (c.bottom) { v[0].xNormal = flat; v[2].xNormal = flat; }
                cell.Triangulate();
                Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(2), $"Straight quad for case {c.mask}");
                AssertNegativeZ(cell.Mesh);
            }

            // Three-corner cases: erase a square notch from a full cell, keeping its inner corner.
            var notches = new[]
            {
                (mask: 7, center: new Vector2(0.75f, 0.75f), sharp: new Vector2(0.55f, 0.55f)),
                (mask: 11, center: new Vector2(0.25f, 0.75f), sharp: new Vector2(0.45f, 0.55f)),
                (mask: 13, center: new Vector2(0.75f, 0.25f), sharp: new Vector2(0.55f, 0.45f)),
                (mask: 14, center: new Vector2(0.25f, 0.25f), sharp: new Vector2(0.45f, 0.45f)),
            };
            foreach (var n in notches)
            {
                MS03.VoxelGrid cell = CreateCell("MS03 Notch " + n.mask);
                Stamp(cell, new MS03.VoxelStencil(), true, 2f, 0.5f, 0.5f);
                Stamp(cell, new MS03.VoxelStencil(), false, 0.2f, n.center.x, n.center.y);
                int mask = 0;
                for (int k = 0; k < 4; k++) if (cell.Voxels[k].state) mask |= 1 << k;
                Assert.That(mask, Is.EqualTo(n.mask));
                Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(4), $"Sharp hexagon for case {n.mask}");
                Assert.That(cell.Mesh.vertexCount, Is.EqualTo(6));
                Assert.That(HasVertex(cell.Mesh, n.sharp), Is.True);
                Assert.That(Area(cell.Mesh), Is.EqualTo(0.25f - 0.04f).Within(1e-4f));
                AssertNegativeZ(cell.Mesh);

                // At 60 degrees the right-angle notch is no longer a feature: the hexagon falls back to
                // a clipped pentagon (3 triangles) that cuts the 0.2 x 0.2 notch corner off diagonally.
                cell.SetMaxFeatureAngle(60f);
                Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(3), $"Fallback pentagon for case {n.mask}");
                Assert.That(HasVertex(cell.Mesh, n.sharp), Is.False);
                Assert.That(Area(cell.Mesh), Is.EqualTo(0.25f - 0.02f).Within(1e-4f));
                AssertNegativeZ(cell.Mesh);
            }

            // IsInsideCell rejection: the tangents meet outside the cell, so no corner point is added.
            // Case 3 (A and B): a 90 degree roof whose peak (0.5, 0.85) lies above the cell -> straight quad.
            MS03.VoxelGrid roof = CreateCell("MS03 Roof Outside");
            MS03.Voxel[] r = roof.Voxels;
            r[0].state = true; r[1].state = true;
            r[0].yEdge = 0.6f; r[0].yNormal = new Vector2(-s, s);
            r[1].yEdge = 0.6f; r[1].yNormal = new Vector2(s, s);
            roof.Triangulate();
            Vector2 peak = MS03.VoxelGrid.ComputeIntersection(new Vector2(0.25f, 0.6f), r[0].yNormal, new Vector2(0.75f, 0.6f), r[1].yNormal);
            Assert.That(Vector2.Distance(peak, new Vector2(0.5f, 0.85f)), Is.LessThan(1e-4f));
            Assert.That(roof.IsSharpFeature(r[0].yNormal, r[1].yNormal), Is.True);
            Assert.That(MS03.VoxelGrid.IsInsideCell(peak, r[0], r[3]), Is.False);
            Assert.That(roof.Mesh.triangles.Length / 3, Is.EqualTo(2), "Case 3 falls back to AddQuadAB");
            Assert.That(Area(roof.Mesh), Is.EqualTo(0.5f * 0.35f).Within(1e-4f));
            Assert.That(HasVertex(roof.Mesh, peak, 1e-3f), Is.False);
            AssertNegativeZ(roof.Mesh);

            // Case 14 (B, C and D): tilted normals around the empty corner A meet beyond D -> pentagon.
            MS03.VoxelGrid notch = CreateCell("MS03 Notch Outside");
            MS03.Voxel[] t = notch.Voxels;
            t[1].state = true; t[2].state = true; t[3].state = true;
            t[0].xEdge = 0.45f; t[0].xNormal = new Vector2(-1f, 0.7f).normalized;
            t[0].yEdge = 0.45f; t[0].yNormal = new Vector2(0.7f, -1f).normalized;
            notch.Triangulate();
            Vector2 far = MS03.VoxelGrid.ComputeIntersection(new Vector2(0.45f, 0.25f), t[0].xNormal, new Vector2(0.25f, 0.45f), t[0].yNormal);
            Assert.That(far.x, Is.GreaterThan(0.75f), $"Tangents meet outside the cell: {far}");
            Assert.That(notch.IsSharpFeature(t[0].xNormal, t[0].yNormal), Is.True);
            Assert.That(MS03.VoxelGrid.IsInsideCell(far, t[0], t[3]), Is.False);
            Assert.That(notch.Mesh.triangles.Length / 3, Is.EqualTo(3), "Case 14 falls back to AddPentagonBCD");
            Assert.That(Area(notch.Mesh), Is.EqualTo(0.25f - 0.02f).Within(1e-4f));
            AssertNegativeZ(notch.Mesh);
        }

        [Test]
        public void MS03_対角ケース6と9の分離とConnected結合をIsBelowLineで検証する()
        {
            // IsBelowLine: negative determinant means the point lies right of start -> end.
            Assert.That(MS03.VoxelGrid.IsBelowLine(new Vector2(1f, 0f), Vector2.zero, Vector2.up), Is.True);
            Assert.That(MS03.VoxelGrid.IsBelowLine(new Vector2(-1f, 0f), Vector2.zero, Vector2.up), Is.False);
            Assert.That(MS03.VoxelGrid.IsBelowLine(new Vector2(0.5f, -1f), Vector2.zero, Vector2.right), Is.True);

            // Small squares on opposite corners stay separate: two sharp quads.
            var separate = new[]
            {
                (mask: 6, c1: new Vector2(0.75f, 0.25f), c2: new Vector2(0.25f, 0.75f), p1: new Vector2(0.6f, 0.4f), p2: new Vector2(0.4f, 0.6f)),
                (mask: 9, c1: new Vector2(0.25f, 0.25f), c2: new Vector2(0.75f, 0.75f), p1: new Vector2(0.4f, 0.4f), p2: new Vector2(0.6f, 0.6f)),
            };
            foreach (var c in separate)
            {
                MS03.VoxelGrid cell = CreateCell("MS03 Separate " + c.mask);
                Stamp(cell, new MS03.VoxelStencil(), true, 0.15f, c.c1.x, c.c1.y);
                Stamp(cell, new MS03.VoxelStencil(), true, 0.15f, c.c2.x, c.c2.y);
                Assert.That(cell.Mesh.triangles.Length / 3, Is.EqualTo(4), $"Two quads for case {c.mask}");
                Assert.That(cell.Mesh.vertexCount, Is.EqualTo(8));
                Assert.That(HasVertex(cell.Mesh, c.p1), Is.True);
                Assert.That(HasVertex(cell.Mesh, c.p2), Is.True);
                Assert.That(Area(cell.Mesh), Is.EqualTo(2f * 0.15f * 0.15f).Within(1e-4f));
                AssertNegativeZ(cell.Mesh);
            }

            // Large overlapping squares: their outlines cross, so the cell becomes one connected band
            // whose two empty corners keep their sharp inner corners.
            var connected = new[]
            {
                (mask: 6, c1: new Vector2(0.75f, 0.25f), c2: new Vector2(0.25f, 0.75f), keep1: new Vector2(0.35f, 0.35f), keep2: new Vector2(0.65f, 0.65f), gone1: new Vector2(0.35f, 0.65f), gone2: new Vector2(0.65f, 0.35f)),
                (mask: 9, c1: new Vector2(0.25f, 0.25f), c2: new Vector2(0.75f, 0.75f), keep1: new Vector2(0.65f, 0.35f), keep2: new Vector2(0.35f, 0.65f), gone1: new Vector2(0.65f, 0.65f), gone2: new Vector2(0.35f, 0.35f)),
            };
            foreach (var c in connected)
            {
                MS03.VoxelGrid cell = CreateCell("MS03 Connected " + c.mask);
                Stamp(cell, new MS03.VoxelStencil(), true, 0.4f, c.c1.x, c.c1.y);
                Stamp(cell, new MS03.VoxelStencil(), true, 0.4f, c.c2.x, c.c2.y);
                int mask = 0;
                for (int k = 0; k < 4; k++) if (cell.Voxels[k].state) mask |= 1 << k;
                Assert.That(mask, Is.EqualTo(c.mask));
                Mesh mesh = cell.Mesh;
                Assert.That(mesh.triangles.Length / 3, Is.EqualTo(6), $"Two connected pentagons for case {c.mask}");
                Assert.That(mesh.vertexCount, Is.EqualTo(8));
                Assert.That(HasVertex(mesh, c.keep1), Is.True, $"Connected corner {c.keep1}");
                Assert.That(HasVertex(mesh, c.keep2), Is.True, $"Connected corner {c.keep2}");
                Assert.That(HasVertex(mesh, c.gone1), Is.False, "Separate-corner point must not be used");
                Assert.That(HasVertex(mesh, c.gone2), Is.False, "Separate-corner point must not be used");
                // Cell area 0.25 minus two empty 0.1 x 0.1 corners.
                Assert.That(Area(mesh), Is.EqualTo(0.23f).Within(1e-4f));
                AssertNegativeZ(mesh);
            }

            // Connected bands whose empty corners must fall back to straight quads
            // (AddQuadBCToA / AddQuadBCToD for case 6, AddQuadADToB / AddQuadADToC for case 9).
            // Case 6 setup: bottom (0.35, 0.25), right (0.75, 0.65), top (0.65, 0.75), left (0.25, 0.35).
            // The B corner (bottom + right normals) is sharp at (0.35, 0.65), so the outlines cross.
            // The top normal leans only 11 degrees from the right normal, so the D corner is never sharp.
            Vector2 tilted = new Vector2(0.2f, 1f).normalized;
            // "flat": the left normal equals the bottom normal, so the A corner is not a feature at all.
            // "belowLine": the A corner is sharp and inside the cell at (0.35, 0.70), but on D's side of C -> B.
            var fallbacks = new[]
            {
                (label: "flat", left: Vector2.left),
                (label: "belowLine", left: new Vector2(0.35f, -0.1f).normalized),
            };
            Vector2 MirrorX(Vector2 n) => new Vector2(-n.x, n.y);
            foreach (var f in fallbacks)
            {
                foreach (int mask in new[] { 6, 9 })
                {
                    MS03.VoxelGrid cell = CreateCell($"MS03 Fallback {mask} {f.label}");
                    MS03.Voxel[] v = cell.Voxels;
                    for (int k = 0; k < 4; k++) v[k].state = (mask & (1 << k)) != 0;
                    if (mask == 6)
                    {
                        v[0].xEdge = 0.35f; v[0].xNormal = Vector2.left;
                        v[1].yEdge = 0.65f; v[1].yNormal = Vector2.up;
                        v[2].xEdge = 0.65f; v[2].xNormal = tilted;
                        v[0].yEdge = 0.35f; v[0].yNormal = f.left;
                    }
                    else
                    {
                        // Case 9 is case 6 mirrored left to right (x -> 1 - x).
                        v[0].xEdge = 0.65f; v[0].xNormal = MirrorX(Vector2.left);
                        v[0].yEdge = 0.65f; v[0].yNormal = MirrorX(Vector2.up);
                        v[2].xEdge = 0.35f; v[2].xNormal = MirrorX(tilted);
                        v[1].yEdge = 0.35f; v[1].yNormal = MirrorX(f.left);
                    }
                    cell.Triangulate();
                    Mesh mesh = cell.Mesh;
                    string label = $"case {mask} {f.label}";
                    Assert.That(mesh.triangles.Length / 3, Is.EqualTo(4), $"{label}: two fallback quads");
                    // The hexagon left after cutting two 0.1 x 0.1 right triangles off the empty corners.
                    Assert.That(Area(mesh), Is.EqualTo(0.25f - 2f * 0.005f).Within(1e-4f), label);
                    AssertNegativeZ(mesh);

                    if (f.label == "belowLine")
                    {
                        // The corner point passes IsSharpFeature and IsInsideCell; only IsBelowLine rejects it.
                        // Case 6 corner A: bottom + left. Case 9 corner B: bottom + right.
                        Vector2 n1 = v[0].xNormal;
                        Vector2 n2 = mask == 6 ? v[0].yNormal : v[1].yNormal;
                        Vector2 p1 = mask == 6 ? new Vector2(0.35f, 0.25f) : new Vector2(0.65f, 0.25f);
                        Vector2 p2 = mask == 6 ? new Vector2(0.25f, 0.35f) : new Vector2(0.75f, 0.35f);
                        Vector2 point = MS03.VoxelGrid.ComputeIntersection(p1, n1, p2, n2);
                        Vector2 expected = mask == 6 ? new Vector2(0.35f, 0.70f) : new Vector2(0.65f, 0.70f);
                        Assert.That(Vector2.Distance(point, expected), Is.LessThan(1e-4f), label);
                        Assert.That(cell.IsSharpFeature(n1, n2), Is.True, label);
                        Assert.That(MS03.VoxelGrid.IsInsideCell(point, v[0], v[3]), Is.True, label);
                        bool below = mask == 6
                            ? MS03.VoxelGrid.IsBelowLine(point, v[2].position, v[1].position)
                            : MS03.VoxelGrid.IsBelowLine(point, v[0].position, v[3].position);
                        Assert.That(below, Is.False, $"{label}: the point lies on the wrong side of the band");
                        Assert.That(HasVertex(mesh, point, 1e-3f), Is.False, $"{label}: rejected point must not be used");
                    }
                }
            }
        }

        [Test]
        public void MS03_2x2チャンク境界で法線引継ぎと鋭い角を保つ()
        {
            // Dummy voxels copy normals and shift crossings (but never the float.MinValue sentinel).
            var source = new MS03.Voxel(0, 0, 0.125f) { state = true, xEdge = 0.1f, xNormal = Vector2.right, yNormal = Vector2.up };
            var dummy = new MS03.Voxel();
            dummy.BecomeXDummyOf(source, 1f);
            Assert.That(dummy.position, Is.EqualTo(new Vector2(1.0625f, 0.0625f)));
            Assert.That(dummy.xEdge, Is.EqualTo(1.1f).Within(1e-6f));
            Assert.That(dummy.yEdge, Is.EqualTo(float.MinValue));
            Assert.That(dummy.xNormal, Is.EqualTo(Vector2.right));
            Assert.That(dummy.yNormal, Is.EqualTo(Vector2.up));
            dummy.BecomeYDummyOf(source, 1f);
            Assert.That(dummy.xEdge, Is.EqualTo(0.1f).Within(1e-6f));
            Assert.That(dummy.yEdge, Is.EqualTo(float.MinValue));
            Assert.That(dummy.yNormal, Is.EqualTo(Vector2.up));
            dummy.BecomeXYDummyOf(source, 1f);
            Assert.That(dummy.position, Is.EqualTo(new Vector2(1.0625f, 1.0625f)));
            Assert.That(dummy.xEdge, Is.EqualTo(1.1f).Within(1e-6f));
            Assert.That(dummy.yEdge, Is.EqualTo(float.MinValue), "XY dummy keeps the missing-crossing sentinel");
            Assert.That(dummy.xNormal, Is.EqualTo(Vector2.right));

            // A source with a real y crossing: Y and XY dummies shift it, the X dummy keeps it as is.
            var both = new MS03.Voxel(0, 0, 0.125f) { state = true, xEdge = 0.1f, yEdge = 0.2f, xNormal = Vector2.right, yNormal = Vector2.up };
            dummy.BecomeYDummyOf(both, 1f);
            Assert.That(dummy.position, Is.EqualTo(new Vector2(0.0625f, 1.0625f)));
            Assert.That(dummy.xEdge, Is.EqualTo(0.1f).Within(1e-6f), "Y dummy does not shift x");
            Assert.That(dummy.yEdge, Is.EqualTo(1.2f).Within(1e-6f), "Y dummy shifts the y crossing");
            dummy.BecomeXDummyOf(both, 1f);
            Assert.That(dummy.yEdge, Is.EqualTo(0.2f).Within(1e-6f), "X dummy does not shift y");
            dummy.BecomeXYDummyOf(both, 1f);
            Assert.That(dummy.xEdge, Is.EqualTo(1.1f).Within(1e-6f));
            Assert.That(dummy.yEdge, Is.EqualTo(1.2f).Within(1e-6f));
            Assert.That(dummy.yNormal, Is.EqualTo(Vector2.up));

            owner = new GameObject("MS03 Chunk Seam");
            owner.SetActive(false);
            var map = owner.AddComponent<MS03.VoxelMap>();
            map.enabled = false;
            map.size = 2f;
            map.voxelResolution = 8;
            map.chunkResolution = 2;
            map.showVoxelMarkers = false;
            map.Initialize();
            owner.SetActive(true);

            // Square [0.99, 1.61]^2 in map space: its bottom-left corner sits inside the XY gap cell of chunk (0, 0).
            var square = new MS03.VoxelStencil();
            square.Initialize(true, 0.31f);
            map.EditVoxels(new Vector3(0.30f, 0.30f, 0f), square);

            MS03.VoxelGrid bottomLeft = map.Chunks[0], right = map.Chunks[1], top = map.Chunks[2];
            Assert.That(top.Voxels[7].xNormal, Is.EqualTo(Vector2.left), "Top chunk keeps the X gap normal");
            Assert.That(right.Voxels[7 * 8].yNormal, Is.EqualTo(Vector2.down), "Right chunk keeps the Y gap normal");

            Mesh gap = bottomLeft.Mesh;
            Assert.That(gap.triangles.Length / 3, Is.EqualTo(2), "The XY gap cell becomes a sharp quad");
            Assert.That(HasVertex(gap, new Vector2(0.99f, 0.99f)), Is.True, "Sharp corner preserved in the XY gap cell");
            Assert.That(HasVertex(gap, new Vector2(1.0625f, 0.99f)), Is.True);
            Assert.That(HasVertex(gap, new Vector2(0.99f, 1.0625f)), Is.True);
            Assert.That(HasVertex(right.Mesh, new Vector2(0.0625f, 0.99f)), Is.True, "Right neighbor shares the seam crossing");
            Assert.That(HasVertex(top.Mesh, new Vector2(0.99f, 0.0625f)), Is.True, "Top neighbor shares the seam crossing");

            float total = 0f;
            foreach (MS03.VoxelGrid chunk in map.Chunks)
            {
                AssertNegativeZ(chunk.Mesh);
                total += Area(chunk.Mesh);
            }
            // The whole square [0.99, 1.61]^2 lies between voxel centers 0.0625 and 1.9375, so it is reproduced exactly.
            Assert.That(total, Is.EqualTo(0.62f * 0.62f).Within(1e-3f));
        }

        [UnityTest]
        public IEnumerator MS03_再生中の角度変更をVoxelMapとSceneが反映し外部マテリアルを破棄しない()
        {
            // A single 1 x 1 chunk with a square on corner A: sharp quad (2 triangles) or clipped triangle (1).
            var external = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "MS03 External Surface" };
            try
            {
                owner = new GameObject("MS03 Runtime Map");
                owner.SetActive(false);
                var map = owner.AddComponent<MS03.VoxelMap>();
                map.size = 1f;
                map.voxelResolution = 2;
                map.chunkResolution = 1;
                map.showVoxelMarkers = false;
                map.maxFeatureAngle = 135f;
                map.Initialize(external);
                owner.SetActive(true);
                var square = new MS03.VoxelStencil();
                square.Initialize(true, 0.2f);
                map.EditVoxels(new Vector3(-0.25f, -0.25f, 0f), square);
                Mesh mesh = map.Chunks[0].Mesh;
                Assert.That(map.SurfaceMaterial, Is.SameAs(external));
                Assert.That(mesh.triangles.Length / 3, Is.EqualTo(2));

                // SetMaxFeatureAngle rebuilds every chunk immediately and clamps to 0..180.
                map.SetMaxFeatureAngle(60f);
                Assert.That(map.maxFeatureAngle, Is.EqualTo(60f));
                Assert.That(map.Chunks[0].maxFeatureAngle, Is.EqualTo(60f));
                Assert.That(mesh.triangles.Length / 3, Is.EqualTo(1));
                map.SetMaxFeatureAngle(500f);
                Assert.That(map.maxFeatureAngle, Is.EqualTo(180f));
                Assert.That(mesh.triangles.Length / 3, Is.EqualTo(2));

                // An Inspector-style edit of the field is picked up by VoxelMap.Update on the next frame.
                Assert.That(map.enabled, Is.True);
                map.maxFeatureAngle = 60f;
                yield return null;
                Assert.That(map.Chunks[0].maxFeatureAngle, Is.EqualTo(60f));
                Assert.That(mesh.triangles.Length / 3, Is.EqualTo(1));

                // Destroying the map leaves the external material alone.
                Object.DestroyImmediate(map);
                Assert.That(external != null, Is.True, "External surface material survives");
                Assert.That(external.shader, Is.Not.Null);

                // A material the map created itself is destroyed with it.
                var ownedObject = new GameObject("MS03 Owned Material");
                ownedObject.transform.SetParent(owner.transform, false);
                ownedObject.SetActive(false);
                var ownedMap = ownedObject.AddComponent<MS03.VoxelMap>();
                ownedMap.size = 1f;
                ownedMap.voxelResolution = 2;
                ownedMap.chunkResolution = 1;
                ownedMap.showVoxelMarkers = false;
                ownedMap.Initialize();
                // OnDestroy only runs for components whose GameObject has been active.
                ownedObject.SetActive(true);
                Material owned = ownedMap.SurfaceMaterial;
                Assert.That(owned != null && owned != external, Is.True);
                Object.DestroyImmediate(ownedMap);
                Assert.That(owned == null, Is.True, "Generated surface material is destroyed with its map");
            }
            finally
            {
                Object.DestroyImmediate(external);
            }

            // The root scene component forwards its own maxFeatureAngle edits to the child map,
            // while edits made directly on the child map are kept.
            Object.DestroyImmediate(owner);
            var scene = MS03.MarchingSquares03Scene.Create(1f, 2, 1, 135f, false);
            owner = scene.gameObject;
            scene.Map.SetVoxelMarkersVisible(false);
            var stamp = new MS03.VoxelStencil();
            stamp.Initialize(true, 0.2f);
            scene.Map.EditVoxels(new Vector3(-0.25f, -0.25f, 0f), stamp);
            Mesh sceneMesh = scene.Map.Chunks[0].Mesh;
            Assert.That(sceneMesh.triangles.Length / 3, Is.EqualTo(2));

            scene.maxFeatureAngle = 60f;
            yield return null;
            Assert.That(scene.Map.maxFeatureAngle, Is.EqualTo(60f), "Scene.Update forwards the angle");
            Assert.That(sceneMesh.triangles.Length / 3, Is.EqualTo(1));

            scene.Map.maxFeatureAngle = 135f;
            yield return null;
            yield return null;
            Assert.That(scene.Map.maxFeatureAngle, Is.EqualTo(135f), "A child edit is not overwritten by the scene");
            Assert.That(sceneMesh.triangles.Length / 3, Is.EqualTo(2));
        }

        [UnityTest]
        public IEnumerator MS03_Mouse入力とURP実描画で鋭い角と曲線が描画される()
        {
            var scene = MS03.MarchingSquares03Scene.Create(2f, 10, 2, 135f, false);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            scene.Map.SetVoxelMarkersVisible(false);
            scene.Map.fillType = true;
            scene.Map.radiusIndex = 2;
            scene.Map.stencilType = MS03.VoxelMap.StencilType.Square;

            var mouse = InputSystem.AddDevice<Mouse>();
            yield return null;
            Physics.SyncTransforms();

            Assert.That(scene.Map.TotalVertexCount(), Is.EqualTo(0));
            var clickWorld = new Vector3(0.03f, 0.04f, 0f);
            Vector2 screen = scene.ViewCamera.WorldToScreenPoint(clickWorld);
            Set(mouse.position, screen);
            Press(mouse.leftButton);
            yield return null;
            Assert.That(Mouse.current.leftButton.isPressed, Is.True);
            scene.Map.HandleInput();
            Release(mouse.leftButton);
            yield return null;

            // The square brush keeps all four right-angle corners, even though they sit between voxels.
            float r = (scene.Map.radiusIndex + 0.5f) * scene.Map.VoxelSize;
            var expectedCorners = new[]
            {
                new Vector2(clickWorld.x - r, clickWorld.y - r), new Vector2(clickWorld.x + r, clickWorld.y - r),
                new Vector2(clickWorld.x - r, clickWorld.y + r), new Vector2(clickWorld.x + r, clickWorld.y + r),
            };
            var worldVertices = new List<Vector2>();
            foreach (MS03.VoxelGrid chunk in scene.Map.Chunks)
            {
                AssertNegativeZ(chunk.Mesh);
                foreach (Vector3 v in chunk.Mesh.vertices)
                {
                    Vector3 w = chunk.transform.TransformPoint(v);
                    worldVertices.Add(new Vector2(w.x, w.y));
                }
            }
            foreach (Vector2 corner in expectedCorners)
            {
                Assert.That(worldVertices.Any(w => Vector2.Distance(w, corner) < 0.005f), Is.True, $"Sharp brush corner {corner}");
            }

            // Real URP rendering of the demo map: crisp squares plus round circles.
            Object.DestroyImmediate(owner);
            scene = MS03.MarchingSquares03Scene.Create(2f, 10, 2, 135f, true);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            scene.Map.SetVoxelMarkersVisible(false);
            Assert.That(scene.Map.TotalTriangleCount(), Is.GreaterThan(0));

            var target = new RenderTexture(192, 192, 24);
            var image = new Texture2D(192, 192, TextureFormat.RGB24, false);
            scene.ViewCamera.targetTexture = target;
            try
            {
                Assert.That(scene.Map.SurfaceMaterial.shader.isSupported, Is.True);
                for (int frame = 0; frame < 5; frame++) yield return null;
                RenderTexture previous = RenderTexture.active;
                try
                {
                    RenderTexture.active = target;
                    image.ReadPixels(new Rect(0, 0, 192, 192), 0, 0);
                    image.Apply();
                }
                finally { RenderTexture.active = previous; }

                Color[] pixels = image.GetPixels();
                Color bg = scene.ViewCamera.backgroundColor;
                int meshPixels = pixels.Count(p => p.g > 0.35f && p.b > 0.35f && p.g - p.r > 0.15f);
                int bgPixels = pixels.Count(p =>
                    Mathf.Abs(p.r - bg.r) < 0.05f && Mathf.Abs(p.g - bg.g) < 0.05f && Mathf.Abs(p.b - bg.b) < 0.05f);
                Assert.That(meshPixels, Is.GreaterThan(2000));
                Assert.That(bgPixels, Is.GreaterThan(4000));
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
