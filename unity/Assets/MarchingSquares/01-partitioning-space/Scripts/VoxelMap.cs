// Adapted from Jasper Flick, Catlike Coding Marching Squares. Code license: MIT-0.
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.MarchingSquares.PartitioningSpace
{
    public sealed class VoxelMap : MonoBehaviour
    {
        public enum StencilType { Square, Circle }

        public float size = 2f;
        public int voxelResolution = 8;
        public int chunkResolution = 2;
        public bool fillType = true;
        [Range(0, 5)] public int radiusIndex = 1;
        public StencilType stencilType = StencilType.Square;
        public bool showVoxelMarkers = true;
        public Camera inputCamera;

        VoxelGrid[] chunks;
        float chunkSize, voxelSize, halfSize;
        readonly VoxelStencil[] stencils = { new VoxelStencil(), new VoxelStencilCircle() };
        Material surfaceMaterial, filledMarkerMaterial, emptyMarkerMaterial;
        bool ownsSurfaceMaterial;
        Mesh markerMesh;
        BoxCollider mapCollider;

        public VoxelGrid[] Chunks => chunks;
        public float ChunkSize => chunkSize;
        public float VoxelSize => voxelSize;
        public float HalfSize => halfSize;
        public Material SurfaceMaterial => surfaceMaterial;

        public void Initialize(Material surfaceMaterial = null)
        {
            if (chunks != null) return;

            voxelResolution = Mathf.Max(1, voxelResolution);
            chunkResolution = Mathf.Max(1, chunkResolution);
            size = Mathf.Max(0.1f, size);

            halfSize = size * 0.5f;
            chunkSize = size / chunkResolution;
            voxelSize = chunkSize / voxelResolution;

            ownsSurfaceMaterial = surfaceMaterial == null;
            this.surfaceMaterial = ownsSurfaceMaterial ? CreateSurfaceMaterial() : surfaceMaterial;
            filledMarkerMaterial = CreateUnlitMaterial(new Color32(118, 224, 255, 255), "Voxel Filled Marker");
            emptyMarkerMaterial = CreateUnlitMaterial(new Color32(78, 94, 118, 255), "Voxel Empty Marker");
            markerMesh = CreateQuadMesh();

            chunks = new VoxelGrid[chunkResolution * chunkResolution];
            for (int i = 0, y = 0; y < chunkResolution; y++)
            {
                for (int x = 0; x < chunkResolution; x++, i++)
                {
                    CreateChunk(i, x, y);
                }
            }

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
            chunk.showVoxelMarkers = showVoxelMarkers;
            chunk.Initialize(voxelResolution, chunkSize, surfaceMaterial, filledMarkerMaterial, emptyMarkerMaterial, markerMesh);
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
            activeStencil.Initialize(fillType, radiusIndex);
            EditVoxels(localPoint, activeStencil);
        }

        public void EditVoxels(Vector3 localPoint, VoxelStencil stencil)
        {
            if (chunks == null) Initialize();

            int centerX = Mathf.FloorToInt((localPoint.x + halfSize) / voxelSize);
            int centerY = Mathf.FloorToInt((localPoint.y + halfSize) / voxelSize);
            int radius = stencil.Radius;

            int minX = centerX - radius - 1;
            int xStart = minX < 0 ? 0 : minX / voxelResolution;
            int maxX = centerX + radius;
            int xEnd = maxX < 0 ? -1 : Mathf.Min(maxX / voxelResolution, chunkResolution - 1);

            int minY = centerY - radius - 1;
            int yStart = minY < 0 ? 0 : minY / voxelResolution;
            int maxY = centerY + radius;
            int yEnd = maxY < 0 ? -1 : Mathf.Min(maxY / voxelResolution, chunkResolution - 1);

            int voxelYOffset = yEnd * voxelResolution;
            for (int y = yEnd; y >= yStart; y--)
            {
                int i = y * chunkResolution + xEnd;
                int voxelXOffset = xEnd * voxelResolution;
                for (int x = xEnd; x >= xStart; x--, i--)
                {
                    stencil.SetCenter(centerX - voxelXOffset, centerY - voxelYOffset);
                    chunks[i].Apply(stencil);
                    voxelXOffset -= voxelResolution;
                }
                voxelYOffset -= voxelResolution;
            }
        }

        public void SetVoxelMarkersVisible(bool visible)
        {
            showVoxelMarkers = visible;
            if (chunks == null) return;
            for (int i = 0; i < chunks.Length; i++)
            {
                chunks[i].SetVoxelMarkersVisible(visible);
            }
        }

        public int TotalVertexCount()
        {
            int count = 0;
            for (int i = 0; i < chunks.Length; i++) count += chunks[i].Mesh.vertexCount;
            return count;
        }

        public int TotalTriangleCount()
        {
            int count = 0;
            for (int i = 0; i < chunks.Length; i++) count += chunks[i].Mesh.triangles.Length / 3;
            return count;
        }

        static Material CreateSurfaceMaterial()
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Marching Squares 01 Lit" };
            material.SetColor("_BaseColor", new Color(0.24f, 0.64f, 0.90f));
            material.SetFloat("_Smoothness", 0.25f);
            return material;
        }

        static Material CreateUnlitMaterial(Color color, string name)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit")) { name = name };
            material.SetColor("_BaseColor", color);
            return material;
        }

        static Mesh CreateQuadMesh()
        {
            var quad = new Mesh { name = "Voxel Marker Quad" };
            quad.vertices = new[]
            {
                new Vector3(-0.5f, -0.5f, 0f),
                new Vector3(-0.5f, 0.5f, 0f),
                new Vector3(0.5f, 0.5f, 0f),
                new Vector3(0.5f, -0.5f, 0f),
            };
            quad.triangles = new[] { 0, 1, 2, 0, 2, 3 };
            quad.RecalculateNormals();
            return quad;
        }

        void OnDestroy()
        {
            if (ownsSurfaceMaterial && surfaceMaterial != null) DestroyImmediate(surfaceMaterial);
            if (filledMarkerMaterial != null) DestroyImmediate(filledMarkerMaterial);
            if (emptyMarkerMaterial != null) DestroyImmediate(emptyMarkerMaterial);
            if (markerMesh != null) DestroyImmediate(markerMesh);
        }
    }
}
