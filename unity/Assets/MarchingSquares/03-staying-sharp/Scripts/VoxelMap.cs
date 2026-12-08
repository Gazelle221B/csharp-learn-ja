// Adapted from Jasper Flick, Catlike Coding Marching Squares 3. Code license: MIT-0.
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.MarchingSquares.StayingSharp
{
    public sealed class VoxelMap : MonoBehaviour
    {
        public enum StencilType { Square, Circle }

        public float size = 2f;
        public int voxelResolution = 8;
        public int chunkResolution = 2;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
        public bool fillType = true;
        [Range(0, 5)] public int radiusIndex = 1;
        public StencilType stencilType = StencilType.Circle;
        public bool showVoxelMarkers = true;
        public Camera inputCamera;

        VoxelGrid[] chunks;
        float chunkSize, voxelSize, halfSize;
        readonly VoxelStencil[] stencils = { new VoxelStencil(), new VoxelStencilCircle() };
        Material surfaceMaterial, filledMarkerMaterial, emptyMarkerMaterial;
        // Only materials this map created itself; external ones are never destroyed here.
        Material ownedSurfaceMaterial;
        float appliedFeatureAngle;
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

            maxFeatureAngle = Mathf.Clamp(maxFeatureAngle, 0f, 180f);
            appliedFeatureAngle = maxFeatureAngle;

            if (surfaceMaterial == null)
            {
                ownedSurfaceMaterial = CreateSurfaceMaterial();
                surfaceMaterial = ownedSurfaceMaterial;
            }
            this.surfaceMaterial = surfaceMaterial;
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
            chunk.Initialize(voxelResolution, chunkSize, maxFeatureAngle, surfaceMaterial, filledMarkerMaterial, emptyMarkerMaterial, markerMesh);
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
            // Rebuild when the angle was changed in the Inspector during Play mode.
            if (!Mathf.Approximately(maxFeatureAngle, appliedFeatureAngle)) SetMaxFeatureAngle(maxFeatureAngle);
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
            for (int i = 0; i < chunks.Length; i++)
            {
                chunks[i].SetMaxFeatureAngle(maxFeatureAngle);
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
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Marching Squares 03 Lit" };
            material.SetColor("_BaseColor", new Color(0.24f, 0.72f, 0.86f));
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
            if (ownedSurfaceMaterial != null) DestroyImmediate(ownedSurfaceMaterial);
            if (filledMarkerMaterial != null) DestroyImmediate(filledMarkerMaterial);
            if (emptyMarkerMaterial != null) DestroyImmediate(emptyMarkerMaterial);
            if (markerMesh != null) DestroyImmediate(markerMesh);
        }
    }
}
