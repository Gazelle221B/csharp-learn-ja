using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using MS03 = CSharpLearn.MarchingSquares.StayingSharp;
using MS04 = CSharpLearn.MarchingSquares.ErectingWalls;

namespace UnityVerify
{
    public sealed class MarchingSquares04Tests : InputTestFixture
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
        MS04.VoxelGrid CreateCell(string name, float maxFeatureAngle = 135f, float wallDepth = 0.25f)
        {
            var grid = Child(name).AddComponent<MS04.VoxelGrid>();
            grid.Initialize(2, 1f, maxFeatureAngle, wallDepth);
            return grid;
        }

        static void Stamp(MS04.VoxelGrid grid, MS04.VoxelStencil stencil, bool fill, float radius, Vector2 center)
        {
            stencil.Initialize(fill, radius);
            stencil.SetCenter(center.x, center.y);
            grid.Apply(stencil);
        }

        static readonly Vector2 A = new Vector2(0.25f, 0.25f), B = new Vector2(0.75f, 0.25f),
            C = new Vector2(0.25f, 0.75f), D = new Vector2(0.75f, 0.75f);

        // Every cell case, built from 0.15 squares on the filled corners, plus the two connected diagonals.
        static IEnumerable<(string label, int mask, Vector2[] squares, float radius)> Scenarios()
        {
            Vector2[] corners = { A, B, C, D };
            for (int mask = 1; mask < 15; mask++)
            {
                var squares = Enumerable.Range(0, 4).Where(k => (mask & (1 << k)) != 0).Select(k => corners[k]).ToArray();
                yield return ("case " + mask, mask, squares, 0.15f);
            }
            yield return ("case 6 connected", 6, new[] { B, C }, 0.4f);
            yield return ("case 9 connected", 9, new[] { A, D }, 0.4f);
        }

        MS04.VoxelGrid Build((string label, int mask, Vector2[] squares, float radius) scenario, float maxFeatureAngle = 135f)
        {
            MS04.VoxelGrid cell = CreateCell("MS04 " + scenario.label, maxFeatureAngle);
            foreach (Vector2 square in scenario.squares)
            {
                Stamp(cell, new MS04.VoxelStencil(), true, scenario.radius, square);
            }
            int mask = 0;
            for (int k = 0; k < 4; k++) if (cell.Voxels[k].state) mask |= 1 << k;
            Assert.That(mask, Is.EqualTo(scenario.mask), scenario.label);
            return cell;
        }

        static float SurfaceArea(Mesh mesh)
        {
            Vector3[] v = mesh.vertices;
            int[] t = mesh.triangles;
            float area = 0f;
            for (int i = 0; i < t.Length; i += 3) area += -Vector3.Cross(v[t[i + 1]] - v[t[i]], v[t[i + 2]] - v[t[i]]).z * 0.5f;
            return area;
        }

        static bool InsideSurface(Mesh surface, Vector2 p)
        {
            Vector3[] v = surface.vertices;
            int[] t = surface.triangles;
            for (int i = 0; i < t.Length; i += 3)
            {
                Vector2 a = v[t[i]], b = v[t[i + 1]], c = v[t[i + 2]];
                // Clockwise triangles: the inside is right of (or on) every edge, so shared diagonals count too.
                if (Side(p, a, b) <= 1e-7f && Side(p, b, c) <= 1e-7f && Side(p, c, a) <= 1e-7f)
                {
                    return true;
                }
            }
            return false;
        }

        static float Side(Vector2 p, Vector2 start, Vector2 end) =>
            (end.x - start.x) * (p.y - start.y) - (end.y - start.y) * (p.x - start.x);

        // Each AddSection writes two triangles (a, b, b + 1) and (a, b + 1, a + 1): read back segment a -> b.
        static List<(Vector3 from, Vector3 to, Vector3 normalFrom, Vector3 normalTo)> WallSegments(Mesh wall)
        {
            Vector3[] v = wall.vertices;
            Vector3[] n = wall.normals;
            int[] t = wall.triangles;
            var segments = new List<(Vector3, Vector3, Vector3, Vector3)>();
            for (int i = 0; i < t.Length; i += 6)
            {
                segments.Add((v[t[i]], v[t[i + 1]], n[t[i]], n[t[i + 1]]));
            }
            return segments;
        }

        static void AssertWallFacesOutward(Mesh wall, string label)
        {
            Vector3[] v = wall.vertices;
            Vector3[] n = wall.normals;
            int[] t = wall.triangles;
            Assert.That(t.Length % 6, Is.EqualTo(0), label);
            for (int i = 0; i < t.Length; i += 3)
            {
                Vector3 face = Vector3.Cross(v[t[i + 1]] - v[t[i]], v[t[i + 2]] - v[t[i]]);
                Assert.That(face.sqrMagnitude, Is.GreaterThan(1e-12f), $"{label}: degenerate wall triangle {i / 3}");
                face.Normalize();
                Assert.That(Mathf.Abs(face.z), Is.LessThan(1e-4f), $"{label}: wall must be vertical");
                Vector3 average = (n[t[i]] + n[t[i + 1]] + n[t[i + 2]]).normalized;
                Assert.That(Vector3.Dot(face, average), Is.GreaterThan(0.5f), $"{label}: triangle {i / 3} face {face} vs normal {average}");
            }
        }

        [Test]
        public void MS04_Surfaceメッシュが第3回と同じ2D輪郭と面積を保つ()
        {
            var grid03 = Child("MS03 Reference").AddComponent<MS03.VoxelGrid>();
            grid03.showVoxelMarkers = false;
            grid03.Initialize(8, 1f, 135f);
            var grid04 = Child("MS04 Surface").AddComponent<MS04.VoxelGrid>();
            grid04.Initialize(8, 1f, 135f, 0.25f);

            void Both(bool circle, bool fill, float radius, float x, float y)
            {
                MS03.VoxelStencil s03 = circle ? new MS03.VoxelStencilCircle() : new MS03.VoxelStencil();
                s03.Initialize(fill, radius);
                s03.SetCenter(x, y);
                grid03.Apply(s03);
                MS04.VoxelStencil s04 = circle ? new MS04.VoxelStencilCircle() : new MS04.VoxelStencil();
                Stamp(grid04, s04, fill, radius, new Vector2(x, y));
            }

            Both(false, true, 0.27f, 0.36f, 0.62f);
            Both(false, false, 0.09f, 0.33f, 0.64f);
            Both(true, true, 0.24f, 0.66f, 0.33f);
            Both(true, false, 0.12f, 0.70f, 0.30f);
            Both(false, true, 0.11f, 0.71f, 0.72f);

            Mesh surface = grid04.SurfaceMesh;
            Mesh reference = grid03.Mesh;
            Assert.That(surface.triangles.Length, Is.EqualTo(reference.triangles.Length));
            Assert.That(surface.vertexCount, Is.EqualTo(reference.vertexCount));
            Assert.That(SurfaceArea(surface), Is.EqualTo(SurfaceArea(reference)).Within(1e-5f));
            Assert.That(SurfaceArea(surface), Is.GreaterThan(0.2f));

            Vector3[] a = surface.vertices, b = reference.vertices;
            for (int i = 0; i < a.Length; i++)
            {
                Assert.That(a[i].z, Is.EqualTo(0f));
                Assert.That(Vector3.Distance(a[i], b[i]), Is.LessThan(1e-6f), $"Vertex {i}");
            }
            int[] t = surface.triangles;
            Vector3[] normals = surface.normals;
            for (int i = 0; i < t.Length; i += 3)
            {
                Assert.That(Vector3.Cross(a[t[i + 1]] - a[t[i]], a[t[i + 2]] - a[t[i]]).z, Is.LessThan(0f));
            }
            Assert.That(normals.All(n => n == Vector3.back), Is.True, "The top surface faces the camera at -Z");
            Assert.That(grid04.Surface.GetComponent<MeshRenderer>(), Is.Not.Null);
            Assert.That(grid04.Wall.transform.parent, Is.EqualTo(grid04.transform));
        }

        [Test]
        public void MS04_Wallメッシュがz0からwallDepthへ押し出され外向き法線と巻き順を保つ()
        {
            foreach (var scenario in Scenarios())
            {
                MS04.VoxelGrid cell = Build(scenario);
                Mesh wall = cell.WallMesh;
                Assert.That(wall.triangles.Length, Is.GreaterThan(0), scenario.label);
                foreach (Vector3 v in wall.vertices)
                {
                    Assert.That(Mathf.Abs(v.z) < 1e-6f || Mathf.Abs(v.z - 0.25f) < 1e-6f, Is.True, $"{scenario.label}: z = {v.z}");
                }
                Vector3[] verts = wall.vertices;
                for (int i = 0; i < verts.Length; i += 2)
                {
                    Assert.That(verts[i].z, Is.EqualTo(0.25f).Within(1e-6f), "Even index: bottom");
                    Assert.That(verts[i + 1].z, Is.EqualTo(0f).Within(1e-6f), "Odd index: top");
                    Assert.That(Vector2.Distance(verts[i], verts[i + 1]), Is.LessThan(1e-6f));
                }
                AssertWallFacesOutward(wall, scenario.label);
            }

            // Full and empty cells have no outline, so no wall.
            MS04.VoxelGrid full = CreateCell("MS04 Full");
            Stamp(full, new MS04.VoxelStencil(), true, 2f, new Vector2(0.5f, 0.5f));
            Assert.That(full.WallMesh.vertexCount, Is.EqualTo(0));
            Assert.That(full.SurfaceMesh.triangles.Length / 3, Is.EqualTo(2));

            // A smooth circle over a larger grid, with a different depth.
            var round = Child("MS04 Round").AddComponent<MS04.VoxelGrid>();
            round.Initialize(8, 1f, 135f, 0.4f);
            Stamp(round, new MS04.VoxelStencilCircle(), true, 0.36f, new Vector2(0.48f, 0.51f));
            Assert.That(round.WallMesh.vertices.All(v => Mathf.Abs(v.z) < 1e-6f || Mathf.Abs(v.z - 0.4f) < 1e-6f), Is.True);
            AssertWallFacesOutward(round.WallMesh, "circle");
        }

        [Test]
        public void MS04_鋭い角の壁頂点が二重化され左右2本の法線を分ける()
        {
            // A square corner in a single cell: wall Ly -> P -> Ex with P = (0.45, 0.45).
            MS04.VoxelGrid cell = CreateCell("MS04 Sharp Wall");
            Stamp(cell, new MS04.VoxelStencil(), true, 0.2f, A);
            Mesh wall = cell.WallMesh;
            Vector3[] v = wall.vertices;
            Vector3[] n = wall.normals;
            var corner = new Vector2(0.45f, 0.45f);
            int[] atCorner = Enumerable.Range(0, v.Length).Where(i => Vector2.Distance(v[i], corner) < 1e-5f).ToArray();
            Assert.That(atCorner.Length, Is.EqualTo(4), "Two bottom/top pairs share the sharp corner position");
            Assert.That(atCorner.Count(i => Mathf.Abs(v[i].z) < 1e-6f), Is.EqualTo(2));
            Vector3[] cornerNormals = atCorner.Select(i => n[i]).Distinct().ToArray();
            Assert.That(cornerNormals.Length, Is.EqualTo(2));
            Assert.That(Vector3.Dot(cornerNormals[0], cornerNormals[1]), Is.LessThan(0.5f), "Split normals");
            Assert.That(cornerNormals.Contains(Vector3.up) && cornerNormals.Contains(Vector3.right), Is.True);
            Assert.That(v.Length, Is.EqualTo(8));
            Assert.That(wall.triangles.Length / 3, Is.EqualTo(4));
            AssertWallFacesOutward(wall, "sharp corner");

            // With the feature disabled the corner is clipped: one section, no duplicated position.
            cell.SetMaxFeatureAngle(0f);
            Assert.That(cell.WallMesh.vertexCount, Is.EqualTo(4));
            Assert.That(cell.WallMesh.triangles.Length / 3, Is.EqualTo(2));

            // A smooth circle: every crossing owns exactly one pair whose normal points away from the center.
            var round = Child("MS04 Smooth Wall").AddComponent<MS04.VoxelGrid>();
            round.Initialize(8, 1f, 135f, 0.25f);
            var center = new Vector2(0.47f, 0.52f);
            Stamp(round, new MS04.VoxelStencilCircle(), true, 0.38f, center);
            Vector3[] rv = round.WallMesh.vertices;
            Vector3[] rn = round.WallMesh.normals;
            Assert.That(rv.Length, Is.GreaterThan(32));
            var positions = new HashSet<(int, int)>();
            for (int i = 0; i < rv.Length; i += 2)
            {
                Assert.That(positions.Add((Mathf.RoundToInt(rv[i].x * 10000f), Mathf.RoundToInt(rv[i].y * 10000f))), Is.True,
                    $"Smooth outline must not duplicate vertex pairs: {rv[i]}");
                Vector2 radial = ((Vector2)rv[i] - center).normalized;
                Assert.That(Vector2.Dot(rn[i], radial), Is.GreaterThan(0.9999f));
                Assert.That(rn[i + 1], Is.EqualTo(rn[i]));
            }
        }

        [Test]
        public void MS04_2x2チャンク境界をまたいで壁面が途切れなく接続する()
        {
            void CheckClosed(MS04.VoxelMap map, string label, out List<(Vector2 from, Vector2 to)> segments)
            {
                segments = new List<(Vector2, Vector2)>();
                var degree = new Dictionary<(int, int), int>();
                for (int k = 0; k < map.Chunks.Length; k++)
                {
                    MS04.VoxelGrid chunk = map.Chunks[k];
                    Vector2 origin = new Vector2(k % map.chunkResolution, k / map.chunkResolution) * map.ChunkSize;
                    AssertWallFacesOutward(chunk.WallMesh, label);
                    foreach (var s in WallSegments(chunk.WallMesh))
                    {
                        Vector2 from = origin + (Vector2)s.from, to = origin + (Vector2)s.to;
                        if (Vector2.Distance(from, to) < 1e-6f) continue;
                        segments.Add((from, to));
                        foreach (Vector2 p in new[] { from, to })
                        {
                            var key = (Mathf.RoundToInt(p.x * 10000f), Mathf.RoundToInt(p.y * 10000f));
                            degree[key] = degree.TryGetValue(key, out int d) ? d + 1 : 1;
                        }
                    }
                }
                Assert.That(segments.Count, Is.GreaterThan(8), label);
                foreach (var entry in degree)
                {
                    Assert.That(entry.Value, Is.EqualTo(2), $"{label}: open wall end at {entry.Key}");
                }
            }

            MS04.VoxelMap CreateMap(string name)
            {
                GameObject go = Child(name);
                go.SetActive(false);
                var map = go.AddComponent<MS04.VoxelMap>();
                map.enabled = false;
                map.size = 2f;
                map.voxelResolution = 8;
                map.chunkResolution = 2;
                map.Initialize();
                go.SetActive(true);
                return map;
            }

            // A circle around the seam crossing: walls must run through the X and Y gap cells without breaks.
            MS04.VoxelMap circleMap = CreateMap("MS04 Seam Circle");
            var circle = new MS04.VoxelStencilCircle();
            circle.Initialize(true, 0.45f);
            circleMap.EditVoxels(new Vector3(0.03f, 0.02f, 0f), circle);
            CheckClosed(circleMap, "circle", out var circleSegments);
            int seamSegments = circleSegments.Count(s =>
                (s.from.x - 1f) * (s.to.x - 1f) <= 0f || (s.from.y - 1f) * (s.to.y - 1f) <= 0f);
            Assert.That(seamSegments, Is.GreaterThanOrEqualTo(4), "Walls must cross both chunk seams");

            // A square whose corner sits in the XY gap cell: the sharp wall corner must be built by chunk (0, 0).
            MS04.VoxelMap squareMap = CreateMap("MS04 Seam Square");
            var square = new MS04.VoxelStencil();
            square.Initialize(true, 0.31f);
            squareMap.EditVoxels(new Vector3(0.30f, 0.30f, 0f), square);
            CheckClosed(squareMap, "square", out var squareSegments);
            Vector3[] gapWall = squareMap.Chunks[0].WallMesh.vertices;
            Assert.That(gapWall.Count(v => Vector2.Distance(v, new Vector2(0.99f, 0.99f)) < 1e-4f), Is.EqualTo(4),
                "The XY gap cell keeps a split-normal corner");
            float perimeter = squareSegments.Sum(s => Vector2.Distance(s.from, s.to));
            Assert.That(perimeter, Is.EqualTo(4f * 0.62f).Within(1e-3f));
        }

        [Test]
        public void MS04_全面消去でSurfaceとWallの両方のメッシュが空になる()
        {
            var scene = MS04.MarchingSquares04Scene.Create(2f, 10, 2, 135f, 0.25f, true);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            Assert.That(scene.Map.TotalSurfaceTriangleCount(), Is.GreaterThan(0));
            Assert.That(scene.Map.TotalWallTriangleCount(), Is.GreaterThan(0));

            var clear = new MS04.VoxelStencil();
            clear.Initialize(false, 3f);
            scene.Map.EditVoxels(Vector3.zero, clear);

            foreach (MS04.VoxelGrid chunk in scene.Map.Chunks)
            {
                Assert.That(chunk.SurfaceMesh.vertexCount, Is.EqualTo(0));
                Assert.That(chunk.WallMesh.vertexCount, Is.EqualTo(0));
                foreach (MS04.Voxel v in chunk.Voxels)
                {
                    Assert.That(v.state, Is.False);
                    Assert.That(v.xNormal, Is.EqualTo(Vector2.zero));
                    Assert.That(v.yNormal, Is.EqualTo(Vector2.zero));
                }
            }
            Assert.That(scene.Map.TotalVertexCount(), Is.EqualTo(0));
            Assert.That(scene.Map.TotalTriangleCount(), Is.EqualTo(0));
        }

        [UnityTest]
        public IEnumerator MS04_Mouse入力とURP斜め実描画で上面と照らされた壁と背景を区別できる()
        {
            var scene = MS04.MarchingSquares04Scene.Create(2f, 10, 2, 135f, 0.25f, false);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            scene.Map.fillType = true;
            scene.Map.radiusIndex = 3;
            scene.Map.stencilType = MS04.VoxelMap.StencilType.Circle;
            Assert.That(scene.ViewCamera.orthographic, Is.False);

            var mouse = InputSystem.AddDevice<Mouse>();
            yield return null;
            Physics.SyncTransforms();

            // The angled ray must hit the collider on the z = 0 surface plane.
            var clickWorld = new Vector3(0.12f, -0.08f, 0f);
            Vector2 screen = scene.ViewCamera.WorldToScreenPoint(clickWorld);
            Set(mouse.position, screen);
            Press(mouse.leftButton);
            yield return null;
            Assert.That(Mouse.current.leftButton.isPressed, Is.True);
            scene.Map.HandleInput();
            Release(mouse.leftButton);
            yield return null;

            Assert.That(scene.Map.TotalSurfaceTriangleCount(), Is.GreaterThan(0));
            Assert.That(scene.Map.TotalWallTriangleCount(), Is.GreaterThan(0));
            float expectedRadius = (scene.Map.radiusIndex + 0.5f) * scene.Map.VoxelSize;
            int checkedPairs = 0;
            foreach (MS04.VoxelGrid chunk in scene.Map.Chunks)
            {
                foreach (Vector3 v in chunk.WallMesh.vertices)
                {
                    Vector3 w = chunk.transform.TransformPoint(v);
                    Assert.That(Vector2.Distance(w, clickWorld), Is.EqualTo(expectedRadius).Within(0.01f));
                    checkedPairs++;
                }
            }
            Assert.That(checkedPairs, Is.GreaterThan(16));

            // Real URP rendering from the angled camera: top surface, lit walls and background are all visible.
            Object.DestroyImmediate(owner);
            scene = MS04.MarchingSquares04Scene.Create(2f, 10, 2, 135f, 0.25f, true);
            owner = scene.gameObject;
            scene.Map.enabled = false;

            var target = new RenderTexture(256, 208, 24);
            var image = new Texture2D(256, 208, TextureFormat.RGB24, false);
            scene.ViewCamera.targetTexture = target;
            try
            {
                Assert.That(scene.Map.SurfaceMaterial.shader.isSupported, Is.True);
                Assert.That(scene.Map.WallMaterial.shader.isSupported, Is.True);
                for (int frame = 0; frame < 5; frame++) yield return null;
                RenderTexture previous = RenderTexture.active;
                try
                {
                    RenderTexture.active = target;
                    image.ReadPixels(new Rect(0, 0, 256, 208), 0, 0);
                    image.Apply();
                }
                finally { RenderTexture.active = previous; }

                Color[] pixels = image.GetPixels();
                Color bg = scene.ViewCamera.backgroundColor;
                int surfacePixels = pixels.Count(p => p.g > 0.35f && p.b > 0.35f && p.g - p.r > 0.15f);
                int wallPixels = pixels.Count(p => p.r > 0.35f && p.r - p.b > 0.15f && p.r > p.g);
                int bgPixels = pixels.Count(p =>
                    Mathf.Abs(p.r - bg.r) < 0.05f && Mathf.Abs(p.g - bg.g) < 0.05f && Mathf.Abs(p.b - bg.b) < 0.05f);
                Assert.That(surfacePixels, Is.GreaterThan(2500), "Teal top surface");
                Assert.That(wallPixels, Is.GreaterThan(300), "Lit terracotta walls");
                Assert.That(bgPixels, Is.GreaterThan(5000), "Background");
            }
            finally
            {
                scene.ViewCamera.targetTexture = null;
                Object.DestroyImmediate(target);
                Object.DestroyImmediate(image);
            }
        }

        [Test]
        public void MS04_負Zからの向きを含む全12方向のAddSectionヘルパーが外向き法線を作る()
        {
            string EdgeName(Vector2 p)
            {
                if (Mathf.Abs(p.y - 0.25f) < 1e-5f) return "AB";
                if (Mathf.Abs(p.y - 0.75f) < 1e-5f) return "CD";
                if (Mathf.Abs(p.x - 0.25f) < 1e-5f) return "AC";
                if (Mathf.Abs(p.x - 0.75f) < 1e-5f) return "BD";
                return null;
            }

            var expected = new Dictionary<string, string[]>
            {
                ["case 1"] = new[] { "ACAB" }, ["case 2"] = new[] { "ABBD" }, ["case 3"] = new[] { "ACBD" },
                ["case 4"] = new[] { "CDAC" }, ["case 5"] = new[] { "CDAB" }, ["case 6"] = new[] { "ABBD", "CDAC" },
                ["case 7"] = new[] { "CDBD" }, ["case 8"] = new[] { "BDCD" }, ["case 9"] = new[] { "ACAB", "BDCD" },
                ["case 10"] = new[] { "ABCD" }, ["case 11"] = new[] { "ACCD" }, ["case 12"] = new[] { "BDAC" },
                ["case 13"] = new[] { "BDAB" }, ["case 14"] = new[] { "ABAC" },
                ["case 6 connected"] = new[] { "ABAC", "CDBD" }, ["case 9 connected"] = new[] { "ACCD", "BDAB" },
            };
            var seen = new HashSet<string>();
            int sharpScenarios = 0;
            foreach (var scenario in Scenarios())
            {
                MS04.VoxelGrid cell = Build(scenario);
                Mesh surface = cell.SurfaceMesh;
                var segments = WallSegments(cell.WallMesh);

                // Follow each outline from one cell edge, through any sharp point, to another cell edge.
                var names = new List<string>();
                foreach (var start in segments.Where(s => EdgeName(s.from) != null))
                {
                    var current = start;
                    int guard = 0;
                    while (EdgeName(current.to) == null && guard++ < 4)
                    {
                        Vector3 joint = current.to;
                        current = segments.First(s => Vector2.Distance(s.from, joint) < 1e-5f);
                    }
                    if (guard > 0) sharpScenarios++;
                    names.Add(EdgeName(start.from) + EdgeName(current.to));
                }
                names.Sort();
                Assert.That(names, Is.EqualTo(expected[scenario.label].OrderBy(x => x).ToList()), scenario.label);
                seen.UnionWith(names);

                // Every wall face points from the filled top surface into the empty side.
                foreach (var s in segments)
                {
                    Vector2 from = s.from, to = s.to;
                    if (Vector2.Distance(from, to) < 1e-6f) continue;
                    Vector2 direction = (to - from).normalized;
                    var outward = new Vector2(-direction.y, direction.x);
                    Assert.That(Vector2.Dot(outward, s.normalFrom), Is.GreaterThan(0.5f), $"{scenario.label}: Hermite normal");
                    Vector2 middle = (from + to) * 0.5f;
                    Assert.That(InsideSurface(surface, middle - outward * 0.02f), Is.True, $"{scenario.label}: fill behind {middle}");
                    Assert.That(InsideSurface(surface, middle + outward * 0.02f), Is.False, $"{scenario.label}: empty in front of {middle}");
                }
            }
            Assert.That(seen.Count, Is.EqualTo(12), string.Join(", ", seen));
            Assert.That(sharpScenarios, Is.GreaterThanOrEqualTo(8), "Sharp sections (AddSection with an extra point) are covered");
        }
    }
}
