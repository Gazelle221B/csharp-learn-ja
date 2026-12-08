using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using MS01 = CSharpLearn.MarchingSquares.PartitioningSpace;

namespace UnityVerify
{
    public sealed class MarchingSquares01Tests : InputTestFixture
    {
        GameObject owner;

        [TearDown]
        public override void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            base.TearDown();
        }

        static readonly int[] ExpectedTrianglesPerCase =
        {
            0, 1, 1, 2,
            1, 2, 2, 3,
            1, 2, 2, 3,
            2, 3, 3, 2,
        };

        static readonly int[] ExpectedEighthsAreaPerCase =
        {
            0, 1, 1, 4,
            1, 4, 2, 7,
            1, 2, 4, 7,
            4, 7, 7, 8,
        };

        [Test]
        public void MS01_全16通りのセル構成で期待三角形数と負Z時計回り法線を作る()
        {
            owner = new GameObject("MS01 16 Cases");
            var grid = owner.AddComponent<MS01.VoxelGrid>();
            grid.showVoxelMarkers = false;
            grid.Initialize(2, 1f);
            float fullCellArea = grid.VoxelSize * grid.VoxelSize;

            for (int cellType = 0; cellType < 16; cellType++)
            {
                grid.SetVoxelState(0, 0, (cellType & 1) != 0);
                grid.SetVoxelState(1, 0, (cellType & 2) != 0);
                grid.SetVoxelState(0, 1, (cellType & 4) != 0);
                grid.SetVoxelState(1, 1, (cellType & 8) != 0);
                grid.Refresh();

                Mesh mesh = grid.Mesh;
                int[] triangles = mesh.triangles;
                Vector3[] vertices = mesh.vertices;
                Vector3[] normals = mesh.normals;

                Assert.That(triangles.Length / 3, Is.EqualTo(ExpectedTrianglesPerCase[cellType]), $"cellType={cellType}");
                float totalArea = 0f;
                for (int i = 0; i < triangles.Length; i += 3)
                {
                    Vector3 a = vertices[triangles[i]];
                    Vector3 b = vertices[triangles[i + 1]];
                    Vector3 c = vertices[triangles[i + 2]];
                    Vector3 cross = Vector3.Cross(b - a, c - a);
                    Assert.That(cross.z, Is.LessThan(0f), $"cellType={cellType}, tri={i / 3} must face -Z");
                    totalArea += cross.magnitude * 0.5f;
                }
                Assert.That(totalArea, Is.EqualTo(fullCellArea * ExpectedEighthsAreaPerCase[cellType] / 8f).Within(0.0001f),
                    $"cellType={cellType} area mismatch");
                for (int corner = 0; corner < 4; corner++)
                {
                    Vector2 cp = grid.Voxels[corner].position;
                    bool expectedOn = (cellType & (1 << corner)) != 0;
                    bool hasCorner = vertices.Any(v => Mathf.Abs(v.x - cp.x) < 0.0001f && Mathf.Abs(v.y - cp.y) < 0.0001f);
                    Assert.That(hasCorner, Is.EqualTo(expectedOn), $"cellType={cellType}, corner={corner} vertex mismatch");
                }
                bool aOn = (cellType & 1) != 0;
                bool bOn = (cellType & 2) != 0;
                bool cOn = (cellType & 4) != 0;
                bool dOn = (cellType & 8) != 0;
                AssertEdgeMidpoint(vertices, grid.Voxels[0].xEdgePosition, aOn != bOn, cellType, "a-b");
                AssertEdgeMidpoint(vertices, grid.Voxels[0].yEdgePosition, aOn != cOn, cellType, "a-c");
                AssertEdgeMidpoint(vertices, grid.Voxels[1].yEdgePosition, bOn != dOn, cellType, "b-d");
                AssertEdgeMidpoint(vertices, grid.Voxels[2].xEdgePosition, cOn != dOn, cellType, "c-d");
                foreach (Vector3 normal in normals)
                {
                    Assert.That(normal, Is.EqualTo(Vector3.back), $"cellType={cellType}");
                }
            }
        }

        static void AssertEdgeMidpoint(Vector3[] vertices, Vector2 edgePos, bool expectedCrossing, int cellType, string edgeName)
        {
            bool hasEdge = vertices.Any(v => Mathf.Abs(v.x - edgePos.x) < 0.0001f && Mathf.Abs(v.y - edgePos.y) < 0.0001f);
            Assert.That(hasEdge, Is.EqualTo(expectedCrossing), $"cellType={cellType}, edge={edgeName} midpoint mismatch");
        }

        [Test]
        public void MS01_2x2チャンクの継ぎ目でギャップセルを結合し負Z法線を保つ()
        {
            owner = new GameObject("MS01 Chunk Seam");
            owner.SetActive(false);
            var map = owner.AddComponent<MS01.VoxelMap>();
            map.enabled = false;
            map.size = 2f;
            map.voxelResolution = 4;
            map.chunkResolution = 2;
            map.showVoxelMarkers = false;
            map.Initialize();
            owner.SetActive(true);

            var stencil = new MS01.VoxelStencil();
            stencil.Initialize(true, 2);
            map.EditVoxels(Vector3.zero, stencil);

            MS01.VoxelGrid bottomLeft = map.Chunks[0];
            Vector3[] blVertices = bottomLeft.Mesh.vertices;
            Assert.That(blVertices.Any(v => v.x > map.ChunkSize), Is.True, "X gap cell must extend into xNeighbor");
            Assert.That(blVertices.Any(v => v.y > map.ChunkSize), Is.True, "Y gap cell must extend into yNeighbor");
            Assert.That(blVertices.Any(v => v.x > map.ChunkSize && v.y > map.ChunkSize), Is.True, "XY gap cell must extend into xyNeighbor");

            foreach (MS01.VoxelGrid chunk in map.Chunks)
            {
                Vector3[] verts = chunk.Mesh.vertices;
                int[] tris = chunk.Mesh.triangles;
                Assert.That(tris.Length, Is.GreaterThan(0));
                for (int i = 0; i < tris.Length; i += 3)
                {
                    Vector3 cross = Vector3.Cross(verts[tris[i + 1]] - verts[tris[i]], verts[tris[i + 2]] - verts[tris[i]]);
                    Assert.That(cross.z, Is.LessThan(0f));
                }
            }
        }

        [Test]
        public void MS01_四角形と円形ステンシルの塗り消し境界を比較できる()
        {
            owner = new GameObject("MS01 Stencils");
            var sqObj = new GameObject("Square");
            sqObj.transform.SetParent(owner.transform, false);
            var sqGrid = sqObj.AddComponent<MS01.VoxelGrid>();
            sqGrid.showVoxelMarkers = false;
            sqGrid.Initialize(9, 1f);

            var ciObj = new GameObject("Circle");
            ciObj.transform.SetParent(owner.transform, false);
            var ciGrid = ciObj.AddComponent<MS01.VoxelGrid>();
            ciGrid.showVoxelMarkers = false;
            ciGrid.Initialize(9, 1f);

            var square = new MS01.VoxelStencil();
            square.Initialize(true, 2);
            square.SetCenter(4, 4);
            sqGrid.Apply(square);

            var circle = new MS01.VoxelStencilCircle();
            circle.Initialize(true, 2);
            circle.SetCenter(4, 4);
            ciGrid.Apply(circle);

            Assert.That(sqGrid.Voxels.Count(v => v.state), Is.EqualTo(25));
            Assert.That(ciGrid.Voxels.Count(v => v.state), Is.EqualTo(13));

            var squareErase = new MS01.VoxelStencil();
            squareErase.Initialize(false, 1);
            squareErase.SetCenter(4, 4);
            sqGrid.Apply(squareErase);

            var circleErase = new MS01.VoxelStencilCircle();
            circleErase.Initialize(false, 1);
            circleErase.SetCenter(4, 4);
            ciGrid.Apply(circleErase);

            Assert.That(sqGrid.Voxels.Count(v => v.state), Is.EqualTo(16));
            Assert.That(ciGrid.Voxels.Count(v => v.state), Is.EqualTo(8));
        }

        [UnityTest]
        public IEnumerator MS01_Mouse押下とHandleInputのレイキャストで編集できる()
        {
            var scene = MS01.MarchingSquares01Scene.Create(2f, 8, 2, false);
            owner = scene.gameObject;
            scene.Map.enabled = false;
            scene.Map.fillType = true;
            scene.Map.radiusIndex = 2;
            scene.Map.stencilType = MS01.VoxelMap.StencilType.Circle;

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

            Release(mouse.leftButton);
            yield return null;
        }

        [Test]
        public void MS01_複数回の編集と消去を繰り返してもメッシュ配列が整合する()
        {
            owner = new GameObject("MS01 Repeated Edits");
            var map = owner.AddComponent<MS01.VoxelMap>();
            map.enabled = false;
            map.size = 2f;
            map.voxelResolution = 6;
            map.chunkResolution = 2;
            map.showVoxelMarkers = false;
            map.Initialize();

            var fillCircle = new MS01.VoxelStencilCircle();
            fillCircle.Initialize(true, 3);
            map.EditVoxels(new Vector3(-0.3f, 0.25f, 0f), fillCircle);

            var fillSquare = new MS01.VoxelStencil();
            fillSquare.Initialize(true, 2);
            map.EditVoxels(new Vector3(0.35f, -0.25f, 0f), fillSquare);

            var carve = new MS01.VoxelStencilCircle();
            carve.Initialize(false, 2);
            map.EditVoxels(new Vector3(-0.2f, 0.15f, 0f), carve);

            Assert.That(map.TotalTriangleCount(), Is.GreaterThan(0));
            foreach (MS01.VoxelGrid chunk in map.Chunks)
            {
                Mesh mesh = chunk.Mesh;
                int[] tris = mesh.triangles;
                Vector3[] verts = mesh.vertices;
                Assert.That(tris.Length % 3, Is.EqualTo(0));
                foreach (int index in tris)
                {
                    Assert.That(index, Is.InRange(0, verts.Length - 1));
                }
            }

            var clearAll = new MS01.VoxelStencil();
            clearAll.Initialize(false, 16);
            map.EditVoxels(Vector3.zero, clearAll);
            Assert.That(map.TotalVertexCount(), Is.EqualTo(0));
            Assert.That(map.TotalTriangleCount(), Is.EqualTo(0));
        }

        [UnityTest]
        public IEnumerator MS01_URP実描画でメッシュ色と背景色の両方を描く()
        {
            var scene = MS01.MarchingSquares01Scene.Create(2f, 8, 2, true);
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
                int meshPixels = pixels.Count(p => p.b - p.r > 0.25f && p.g > 0.3f);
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
