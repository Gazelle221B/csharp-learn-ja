// Adapted from Jasper Flick, Catlike Coding Marching Squares 4. Code license: MIT-0.
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.MarchingSquares.ErectingWalls
{
    public sealed class VoxelMap : MonoBehaviour
    {
        public enum StencilType { Square, Circle }

        public float size = 2f;
        public int voxelResolution = 8;
        public int chunkResolution = 2;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
        public float wallDepth = 0.25f;
        public bool fillType = true;
        [Range(0, 5)] public int radiusIndex = 1;
        public StencilType stencilType = StencilType.Circle;
        public Camera inputCamera;
        public Material surfaceMaterial;
        public Material wallMaterial;

        VoxelGrid[] chunks;
        float chunkSize, voxelSize, halfSize;
        readonly VoxelStencil[] stencils = { new VoxelStencil(), new VoxelStencilCircle() };
        // Only materials this map created itself; external (or later replaced) ones are never destroyed here.
        Material ownedSurfaceMaterial, ownedWallMaterial;
        float appliedFeatureAngle, appliedWallDepth;
        BoxCollider mapCollider;

        public VoxelGrid[] Chunks => chunks;
        public float ChunkSize => chunkSize;
        public float VoxelSize => voxelSize;
        public float HalfSize => halfSize;
        public Material SurfaceMaterial => surfaceMaterial;
        public Material WallMaterial => wallMaterial;

        public void Initialize()
        {
            if (chunks != null) return;

            voxelResolution = Mathf.Max(1, voxelResolution);
            chunkResolution = Mathf.Max(1, chunkResolution);
            size = Mathf.Max(0.1f, size);
            maxFeatureAngle = Mathf.Clamp(maxFeatureAngle, 0f, 180f);
            appliedFeatureAngle = maxFeatureAngle;
            wallDepth = Mathf.Max(0.01f, wallDepth);
            appliedWallDepth = wallDepth;

            halfSize = size * 0.5f;
            chunkSize = size / chunkResolution;
            voxelSize = chunkSize / voxelResolution;

            if (surfaceMaterial == null)
            {
                ownedSurfaceMaterial = CreateLitMaterial(new Color(0.20f, 0.74f, 0.80f), "Marching Squares 04 Surface");
                surfaceMaterial = ownedSurfaceMaterial;
            }
            if (wallMaterial == null)
            {
                ownedWallMaterial = CreateLitMaterial(new Color(0.88f, 0.48f, 0.26f), "Marching Squares 04 Wall");
                wallMaterial = ownedWallMaterial;
            }

            chunks = new VoxelGrid[chunkResolution * chunkResolution];
            for (int i = 0, y = 0; y < chunkResolution; y++)
            {
                for (int x = 0; x < chunkResolution; x++, i++)
                {
                    CreateChunk(i, x, y);
                }
            }

            // The collider sits on the surface plane z = 0 so mouse rays hit the top, not the walls.
            mapCollider = gameObject.GetComponent<BoxCollider>();
            if (mapCollider == null) mapCollider = gameObject.AddComponent<BoxCollider>();
            mapCollider.center = Vector3.zero;
            mapCollider.size = new Vector3(size, size, 0.01f);
        }

        void Awake()
        {
            Initialize();
        }

        void CreateChunk(int i, int x, int y)
        {
            var chunkObject = new GameObject($"Voxel Chunk ({x}, {y})");
            chunkObject.transform.SetParent(transform, false);
            chunkObject.transform.localPosition = new Vector3(x * chunkSize - halfSize, y * chunkSize - halfSize, 0f);
            VoxelGrid chunk = chunkObject.AddComponent<VoxelGrid>();
            chunk.Initialize(voxelResolution, chunkSize, maxFeatureAngle, wallDepth, surfaceMaterial, wallMaterial);
            chunks[i] = chunk;

            if (x > 0)
            {
                chunks[i - 1].xNeighbor = chunk;
            }
            if (y > 0)
            {
                chunks[i - chunkResolution].yNeighbor = chunk;
                if (x > 0)
                {
                    chunks[i - chunkResolution - 1].xyNeighbor = chunk;
                }
            }
        }

        void Update()
        {
            // Rebuild when the angle or the depth was changed in the Inspector during Play mode.
            if (!Mathf.Approximately(maxFeatureAngle, appliedFeatureAngle)) SetMaxFeatureAngle(maxFeatureAngle);
            if (!Mathf.Approximately(wallDepth, appliedWallDepth)) SetWallDepth(wallDepth);
            HandleInput();
        }

        public void HandleInput()
        {
            if (Mouse.current != null && Mouse.current.leftButton.isPressed)
            {
                TryEditAt(Mouse.current.position.ReadValue());
            }
        }

        public bool TryEditAt(Vector2 screenPosition)
        {
            Camera camera = inputCamera != null ? inputCamera : Camera.main;
            if (camera == null) return false;
            Ray ray = camera.ScreenPointToRay(screenPosition);
            if (!Physics.Raycast(ray, out RaycastHit hit)) return false;
            if (hit.collider.gameObject != gameObject) return false;
            EditVoxels(transform.InverseTransformPoint(hit.point));
            return true;
        }

        public void EditVoxels(Vector3 localPoint)
        {
            VoxelStencil activeStencil = stencils[(int)stencilType];
            activeStencil.Initialize(fillType, (radiusIndex + 0.5f) * voxelSize);
            EditVoxels(localPoint, activeStencil);
        }

        public void EditVoxels(Vector3 localPoint, VoxelStencil stencil)
        {
            if (chunks == null) Initialize();

            float centerX = localPoint.x + halfSize;
            float centerY = localPoint.y + halfSize;
            float radius = stencil.Radius;

            int xStart = Mathf.FloorToInt((centerX - radius - voxelSize) / chunkSize);
            if (xStart < 0) xStart = 0;
            int xEnd = Mathf.FloorToInt((centerX + radius) / chunkSize);
            if (xEnd >= chunkResolution) xEnd = chunkResolution - 1;

            int yStart = Mathf.FloorToInt((centerY - radius - voxelSize) / chunkSize);
            if (yStart < 0) yStart = 0;
            int yEnd = Mathf.FloorToInt((centerY + radius) / chunkSize);
            if (yEnd >= chunkResolution) yEnd = chunkResolution - 1;

            for (int y = yEnd; y >= yStart; y--)
            {
                int i = y * chunkResolution + xEnd;
                for (int x = xEnd; x >= xStart; x--, i--)
                {
                    stencil.SetCenter(centerX - x * chunkSize, centerY - y * chunkSize);
                    chunks[i].Apply(stencil);
                }
            }
        }

        public void SetMaxFeatureAngle(float angle)
        {
            maxFeatureAngle = Mathf.Clamp(angle, 0f, 180f);
            appliedFeatureAngle = maxFeatureAngle;
            if (chunks == null) return;
            for (int i = 0; i < chunks.Length; i++) chunks[i].SetMaxFeatureAngle(maxFeatureAngle);
        }

        public void SetWallDepth(float depth)
        {
            wallDepth = Mathf.Max(0.01f, depth);
            appliedWallDepth = wallDepth;
            if (chunks == null) return;
            for (int i = 0; i < chunks.Length; i++) chunks[i].SetWallDepth(wallDepth);
        }

        public int TotalSurfaceVertexCount()
        {
            int count = 0;
            for (int i = 0; i < chunks.Length; i++) count += chunks[i].SurfaceMesh.vertexCount;
            return count;
        }

        public int TotalSurfaceTriangleCount()
        {
            int count = 0;
            for (int i = 0; i < chunks.Length; i++) count += chunks[i].SurfaceMesh.triangles.Length / 3;
            return count;
        }

        public int TotalWallVertexCount()
        {
            int count = 0;
            for (int i = 0; i < chunks.Length; i++) count += chunks[i].WallMesh.vertexCount;
            return count;
        }

        public int TotalWallTriangleCount()
        {
            int count = 0;
            for (int i = 0; i < chunks.Length; i++) count += chunks[i].WallMesh.triangles.Length / 3;
            return count;
        }

        public int TotalVertexCount() => TotalSurfaceVertexCount() + TotalWallVertexCount();
        public int TotalTriangleCount() => TotalSurfaceTriangleCount() + TotalWallTriangleCount();

        static Material CreateLitMaterial(Color color, string name)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = name };
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0.3f);
            return material;
        }

        void OnDestroy()
        {
            if (ownedSurfaceMaterial != null) DestroyImmediate(ownedSurfaceMaterial);
            if (ownedWallMaterial != null) DestroyImmediate(ownedWallMaterial);
        }
    }
}
