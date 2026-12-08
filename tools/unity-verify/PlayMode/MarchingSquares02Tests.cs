using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using MS02 = CSharpLearn.MarchingSquares.SharingAndCrossing;

namespace UnityVerify
{
    public sealed class MarchingSquares02Tests : InputTestFixture
    {
        GameObject owner;

        [TearDown]
        public override void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            base.TearDown();
        }

        [Test]
        public void MS02_一次元キャッシュで頂点を共有し重複座標を作らない()
        {
            owner = new GameObject("MS02 Vertex Cache");
            var grid = owner.AddComponent<MS02.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(8, 1f);

            var circle = new MS02.VoxelStencilCircle();
            circle.Initialize(true, 0.38f);
            circle.SetCenter(0.5f, 0.5f);
            grid.Apply(circle);

            Mesh mesh = grid.Mesh;
            Vector3[] verts = mesh.vertices;
            int[] tris = mesh.triangles;
            Assert.That(tris.Length, Is.GreaterThan(0));
            // Sharing must use far fewer vertices than unshared triangles (tris.Length).
            Assert.That(verts.Length, Is.LessThan(tris.Length / 2));

            // No duplicate vertex coordinates inside the chunk.
            for (int i = 0; i < verts.Length; i++)
            {
                for (int j = i + 1; j < verts.Length; j++)
                {
                    Assert.That((verts[i] - verts[j]).sqrMagnitude, Is.GreaterThan(1e-8f),
                        $"Duplicate vertex at {i} and {j}: {verts[i]}");
                }
            }

            // All triangles face -Z.
            for (int i = 0; i < tris.Length; i += 3)
            {
                Vector3 cross = Vector3.Cross(verts[tris[i + 1]] - verts[tris[i]], verts[tris[i + 2]] - verts[tris[i]]);
                Assert.That(cross.z, Is.LessThan(0f));
            }
        }

        [Test]
        public void MS02_四角形ステンシルの厳密交点が辺座標に一致し同状態で番兵値へ戻る()
        {
            owner = new GameObject("MS02 Square Crossings");
            var grid = owner.AddComponent<MS02.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(8, 1f);

            var square = new MS02.VoxelStencil();
            square.Initialize(true, 0.21f);
            square.SetCenter(0.48f, 0.52f);
            // XStart = 0.27, XEnd = 0.69, YStart = 0.31, YEnd = 0.73 (none are grid midpoints k*0.125)
            grid.Apply(square);

            int xCrossings = 0, yCrossings = 0;
            foreach (MS02.Voxel v in grid.Voxels)
            {
                if (v.xEdge != float.MinValue)
                {
                    xCrossings++;
                    bool matchesSide = Mathf.Abs(v.xEdge - square.XStart) < 0.0001f || Mathf.Abs(v.xEdge - square.XEnd) < 0.0001f;
                    Assert.That(matchesSide, Is.True, $"Unexpected xEdge={v.xEdge}");
                    float midpoint = v.position.x + grid.VoxelSize * 0.5f;
                    Assert.That(Mathf.Abs(v.xEdge - midpoint), Is.GreaterThan(0.01f));
                }
                if (v.yEdge != float.MinValue)
                {
                    yCrossings++;
                    bool matchesSide = Mathf.Abs(v.yEdge - square.YStart) < 0.0001f || Mathf.Abs(v.yEdge - square.YEnd) < 0.0001f;
                    Assert.That(matchesSide, Is.True, $"Unexpected yEdge={v.yEdge}");
                    float midpoint = v.position.y + grid.VoxelSize * 0.5f;
                    Assert.That(Mathf.Abs(v.yEdge - midpoint), Is.GreaterThan(0.01f));
                }
            }
            Assert.That(xCrossings, Is.GreaterThan(0));
            Assert.That(yCrossings, Is.GreaterThan(0));

            // Erasing the whole grid must reset all edges back to float.MinValue.
            var clear = new MS02.VoxelStencil();
            clear.Initialize(false, 2f);
            clear.SetCenter(0.5f, 0.5f);
            grid.Apply(clear);

            foreach (MS02.Voxel v in grid.Voxels)
            {
                Assert.That(v.state, Is.False);
                Assert.That(v.xEdge, Is.EqualTo(float.MinValue));
                Assert.That(v.yEdge, Is.EqualTo(float.MinValue));
            }
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(0));
        }

        [Test]
        public void MS02_円形ステンシルの全辺交点が円中心から指定半径に一致する()
        {
            owner = new GameObject("MS02 Circle Crossings");
            var grid = owner.AddComponent<MS02.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(8, 1f);

            var center = new Vector2(0.47f, 0.53f);
            const float radius = 0.33f;
            var circle = new MS02.VoxelStencilCircle();
            circle.Initialize(true, radius);
            circle.SetCenter(center.x, center.y);
            grid.Apply(circle);

            int crossingCount = 0;
            foreach (MS02.Voxel v in grid.Voxels)
            {
                if (v.xEdge != float.MinValue)
                {
                    crossingCount++;
                    Assert.That(Vector2.Distance(v.XEdgePoint, center), Is.EqualTo(radius).Within(0.001f));
                }
                if (v.yEdge != float.MinValue)
                {
                    crossingCount++;
                    Assert.That(Vector2.Distance(v.YEdgePoint, center), Is.EqualTo(radius).Within(0.001f));
                }
            }
            Assert.That(crossingCount, Is.GreaterThanOrEqualTo(12));
        }

        [Test]
        public void MS02_チャンク境界をまたぐ円形ステンシルで継ぎ目の交点と負Z法線を保つ()
        {
            owner = new GameObject("MS02 Chunk Seam Crossings");
            owner.SetActive(false);
            var map = owner.AddComponent<MS02.VoxelMap>();
            map.enabled = false;
            map.size = 2f;
            map.voxelResolution = 8;
            map.chunkResolution = 2;
            map.showVoxelMarkers = false;
            map.Initialize();
            owner.SetActive(true);

            // Center (0.62, 0.62) with radius 0.55 places exact crossings directly in the X, Y, and XY chunk gaps.
            var localCenter = new Vector3(-0.38f, -0.38f, 0f);
            var mapCenter = new Vector2(localCenter.x + map.HalfSize, localCenter.y + map.HalfSize);
            const float radius = 0.55f;
            var circle = new MS02.VoxelStencilCircle();
            circle.Initialize(true, radius);
            map.EditVoxels(localCenter, circle);

            int seamCrossings = 0;
            for (int cy = 0; cy < map.chunkResolution; cy++)
            {
                for (int cx = 0; cx < map.chunkResolution; cx++)
                {
                    MS02.VoxelGrid chunk = map.Chunks[cy * map.chunkResolution + cx];
                    Vector2 chunkOrigin = new Vector2(cx * map.ChunkSize, cy * map.ChunkSize);

                    foreach (MS02.Voxel v in chunk.Voxels)
                    {
                        if (v.xEdge != float.MinValue)
                        {
                            Vector2 worldPoint = chunkOrigin + v.XEdgePoint;
                            Assert.That(Vector2.Distance(worldPoint, mapCenter), Is.EqualTo(radius).Within(0.001f));
                            if (Mathf.Abs(worldPoint.x - map.ChunkSize) < map.VoxelSize) seamCrossings++;
                        }
                        if (v.yEdge != float.MinValue)
                        {
                            Vector2 worldPoint = chunkOrigin + v.YEdgePoint;
                            Assert.That(Vector2.Distance(worldPoint, mapCenter), Is.EqualTo(radius).Within(0.001f));
                            if (Mathf.Abs(worldPoint.y - map.ChunkSize) < map.VoxelSize) seamCrossings++;
                        }
                    }

                    Vector3[] verts = chunk.Mesh.vertices;
                    int[] tris = chunk.Mesh.triangles;
                    for (int i = 0; i < tris.Length; i += 3)
                    {
                        Vector3 cross = Vector3.Cross(verts[tris[i + 1]] - verts[tris[i]], verts[tris[i + 2]] - verts[tris[i]]);
                        Assert.That(cross.z, Is.LessThan(0f));
                    }
                }
            }
            Assert.That(map.Chunks[0].Mesh.vertices.Any(v => v.x > map.ChunkSize || v.y > map.ChunkSize), Is.True,
                "Bottom-left chunk must bridge into neighbor gaps");
            Assert.That(seamCrossings, Is.GreaterThanOrEqualTo(4), "Circle must cross both X and Y chunk seams");
        }

        [UnityTest]
        public IEnumerator MS02_Mouse押下とHandleInputで実レイ命中の円形スタンプが押される()
        {
            var scene = MS02.MarchingSquares02Scene.Create(2f, 8, 2, false);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            scene.Map.fillType = true;
            scene.Map.radiusIndex = 2;
            scene.Map.stencilType = MS02.VoxelMap.StencilType.Circle;

            var mouse = InputSystem.AddDevice<Mouse>();
            yield return null;
            Physics.SyncTransforms();

            Assert.That(scene.Map.TotalVertexCount(), Is.EqualTo(0));
            Vector2 centerScreen = scene.ViewCamera.WorldToScreenPoint(Vector3.zero);
            Set(mouse.position, centerScreen);
            Press(mouse.leftButton);
            yield return null;

            Assert.That(Mouse.current.leftButton.isPressed, Is.True);
            scene.Map.HandleInput();
            Assert.That(scene.Map.TotalVertexCount(), Is.GreaterThan(0));
            Assert.That(scene.Map.TotalTriangleCount(), Is.GreaterThan(0));

            // Verify generated crossings lie on the expected radius (2.5 * voxelSize) around map center (1, 1).
            float expectedRadius = (scene.Map.radiusIndex + 0.5f) * scene.Map.VoxelSize;
            var mapCenter = new Vector2(scene.Map.HalfSize, scene.Map.HalfSize);
            int verified = 0;
            for (int cy = 0; cy < scene.Map.chunkResolution; cy++)
            {
                for (int cx = 0; cx < scene.Map.chunkResolution; cx++)
                {
                    MS02.VoxelGrid chunk = scene.Map.Chunks[cy * scene.Map.chunkResolution + cx];
                    Vector2 origin = new Vector2(cx * scene.Map.ChunkSize, cy * scene.Map.ChunkSize);
                    foreach (MS02.Voxel v in chunk.Voxels)
                    {
                        if (v.xEdge != float.MinValue)
                        {
                            Assert.That(Vector2.Distance(origin + v.XEdgePoint, mapCenter), Is.EqualTo(expectedRadius).Within(0.01f));
                            verified++;
                        }
                        if (v.yEdge != float.MinValue)
                        {
                            Assert.That(Vector2.Distance(origin + v.YEdgePoint, mapCenter), Is.EqualTo(expectedRadius).Within(0.01f));
                            verified++;
                        }
                    }
                }
            }
            Assert.That(verified, Is.GreaterThan(0));

            Release(mouse.leftButton);
            yield return null;
        }

        [UnityTest]
        public IEnumerator MS02_URP実描画で滑らかな曲線輪郭がレンダリングされる()
        {
            var scene = MS02.MarchingSquares02Scene.Create(2f, 10, 2, true);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            scene.Map.SetVoxelMarkersVisible(false);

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
                    Mathf.Abs(p.r - bg.r) < 0.05f &&
                    Mathf.Abs(p.g - bg.g) < 0.05f &&
                    Mathf.Abs(p.b - bg.b) < 0.05f);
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
