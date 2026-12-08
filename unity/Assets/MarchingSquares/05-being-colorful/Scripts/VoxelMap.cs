// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    public sealed class VoxelMap : MonoBehaviour
    {
        public enum StencilType { Square, Circle }

        public float size = 2f;
        public int voxelResolution = 8;
        public int chunkResolution = 2;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
        [Range(0f, 90f)] public float maxParallelAngle = 5f;
        public float wallDepth = 0.25f;
        // 0 erases, 1..materials.Length paints that color.
        [Range(0, 3)] public int fillTypeIndex = 1;
        [Range(0, 5)] public int radiusIndex = 1;
        public StencilType stencilType = StencilType.Circle;
        public Camera inputCamera;
        // One surface + wall pair per fill state. Left empty, Initialize creates three colors itself.
        public VoxelMaterials[] materials;

        VoxelGrid[] chunks;
        float chunkSize, voxelSize, halfSize;
        readonly VoxelStencil[] stencils = { new VoxelStencil(), new VoxelStencilCircle() };
        // Only materials this map created itself; external (or later replaced) ones are never destroyed here.
        readonly List<Material> ownedMaterials = new List<Material>();
        float appliedFeatureAngle, appliedParallelAngle, appliedWallDepth;
        BoxCollider mapCollider;

        public VoxelGrid[] Chunks => chunks;
        public float ChunkSize => chunkSize;
        public float VoxelSize => voxelSize;
        public float HalfSize => halfSize;
        public int FillTypeCount => materials.Length;

        static readonly (Color surface, Color wall)[] DefaultColors =
        {
            (new Color(0.18f, 0.72f, 0.78f), new Color(0.14f, 0.50f, 0.56f)), // 1: teal
            (new Color(0.90f, 0.45f, 0.30f), new Color(0.68f, 0.32f, 0.22f)), // 2: coral
            (new Color(0.30f, 0.76f, 0.46f), new Color(0.22f, 0.54f, 0.34f)), // 3: emerald
        };

        public static Color DefaultSurfaceColor(int fillType) => DefaultColors[fillType - 1].surface;
        public static Color DefaultWallColor(int fillType) => DefaultColors[fillType - 1].wall;

        public void Initialize()
        {
            if (chunks != null) return;

            voxelResolution = Mathf.Max(1, voxelResolution);
            chunkResolution = Mathf.Max(1, chunkResolution);
            size = Mathf.Max(0.1f, size);
            maxFeatureAngle = Mathf.Clamp(maxFeatureAngle, 0f, 180f);
            appliedFeatureAngle = maxFeatureAngle;
            maxParallelAngle = Mathf.Clamp(maxParallelAngle, 0f, 90f);
            appliedParallelAngle = maxParallelAngle;
            wallDepth = Mathf.Max(0.01f, wallDepth);
            appliedWallDepth = wallDepth;

            halfSize = size * 0.5f;
            chunkSize = size / chunkResolution;
            voxelSize = chunkSize / voxelResolution;

            if (materials == null || materials.Length == 0)
            {
                materials = new VoxelMaterials[DefaultColors.Length];
                for (int m = 0; m < materials.Length; m++)
                {
                    materials[m] = new VoxelMaterials(
                        CreateOwnedMaterial(DefaultColors[m].surface, $"Marching Squares 05 Surface {m + 1}"),
                        CreateOwnedMaterial(DefaultColors[m].wall, $"Marching Squares 05 Wall {m + 1}"));
                }
            }
            fillTypeIndex = Mathf.Clamp(fillTypeIndex, 0, materials.Length);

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
            chunk.Initialize(voxelResolution, chunkSize, maxFeatureAngle, maxParallelAngle, wallDepth, materials);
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
            // Rebuild when an angle or the depth was changed in the Inspector during Play mode.
            if (!Mathf.Approximately(maxFeatureAngle, appliedFeatureAngle)) SetMaxFeatureAngle(maxFeatureAngle);
            if (!Mathf.Approximately(maxParallelAngle, appliedParallelAngle)) SetMaxParallelAngle(maxParallelAngle);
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
            if (chunks == null) Initialize();
            fillTypeIndex = Mathf.Clamp(fillTypeIndex, 0, materials.Length);
            VoxelStencil activeStencil = stencils[(int)stencilType];
            activeStencil.Initialize(fillTypeIndex, (radiusIndex + 0.5f) * voxelSize);
            EditVoxels(localPoint, activeStencil);
        }

        public void EditVoxels(Vector3 localPoint, VoxelStencil stencil)
        {
            if (chunks == null) Initialize();
            if (stencil.FillType < 0 || stencil.FillType > materials.Length)
            {
                Debug.LogWarning($"Fill type {stencil.FillType} has no material pair (0..{materials.Length}).");
                return;
            }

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

        public void SetMaxParallelAngle(float angle)
        {
            maxParallelAngle = Mathf.Clamp(angle, 0f, 90f);
            appliedParallelAngle = maxParallelAngle;
            if (chunks == null) return;
            for (int i = 0; i < chunks.Length; i++) chunks[i].SetMaxParallelAngle(maxParallelAngle);
        }

        public void SetWallDepth(float depth)
        {
            wallDepth = Mathf.Max(0.01f, depth);
            appliedWallDepth = wallDepth;
            if (chunks == null) return;
            for (int i = 0; i < chunks.Length; i++) chunks[i].SetWallDepth(wallDepth);
        }

        public IEnumerable<Mesh> SurfaceMeshes(int fillType)
        {
            for (int i = 0; i < chunks.Length; i++) yield return chunks[i].SurfaceMesh(fillType);
        }

        public IEnumerable<Mesh> WallMeshes(int fillType)
        {
            for (int i = 0; i < chunks.Length; i++) yield return chunks[i].WallMesh(fillType);
        }

        public int SurfaceTriangleCount(int fillType)
        {
            int count = 0;
            foreach (Mesh mesh in SurfaceMeshes(fillType)) count += mesh.triangles.Length / 3;
            return count;
        }

        public int WallTriangleCount(int fillType)
        {
            int count = 0;
            foreach (Mesh mesh in WallMeshes(fillType)) count += mesh.triangles.Length / 3;
            return count;
        }

        public int TotalSurfaceTriangleCount()
        {
            int count = 0;
            for (int m = 1; m <= materials.Length; m++) count += SurfaceTriangleCount(m);
            return count;
        }

        public int TotalWallTriangleCount()
        {
            int count = 0;
            for (int m = 1; m <= materials.Length; m++) count += WallTriangleCount(m);
            return count;
        }

        public int TotalVertexCount()
        {
            int count = 0;
            for (int m = 1; m <= materials.Length; m++)
            {
                foreach (Mesh mesh in SurfaceMeshes(m)) count += mesh.vertexCount;
                foreach (Mesh mesh in WallMeshes(m)) count += mesh.vertexCount;
            }
            return count;
        }

        public int TotalTriangleCount() => TotalSurfaceTriangleCount() + TotalWallTriangleCount();

        Material CreateOwnedMaterial(Color color, string name)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = name };
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0.3f);
            ownedMaterials.Add(material);
            return material;
        }

        void OnDestroy()
        {
            for (int m = 0; m < ownedMaterials.Count; m++)
            {
                if (ownedMaterials[m] != null) DestroyImmediate(ownedMaterials[m]);
            }
            ownedMaterials.Clear();
        }
    }
}
