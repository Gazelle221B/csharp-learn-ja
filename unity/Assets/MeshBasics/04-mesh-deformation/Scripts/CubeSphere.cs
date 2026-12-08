// Adapted from Jasper Flick, Catlike Coding Cube Sphere. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.MeshBasics.MeshDeformation
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    [DefaultExecutionOrder(-100)]
    public sealed class CubeSphere : MonoBehaviour
    {
        [Range(1, 255)] public int gridSize = 10;
        [Min(0.0001f)] public float radius = 1f;
        public bool useNormalizedMapping;
        public Mesh Mesh { get; private set; }
        readonly Dictionary<Vector3Int, int> indices = new Dictionary<Vector3Int, int>();
        Vector3[] vertices, normals;
        Color32[] cubeUV;

        void Awake() { if (Mesh == null) Generate(); }

        public void Generate()
        {
            gridSize = Mathf.Clamp(gridSize, 1, 255);
            radius = Mathf.Max(radius, 0.0001f);
            if (Mesh != null) DestroyImmediate(Mesh);
            indices.Clear();
            int count = 8 + (gridSize - 1) * 12 + (gridSize - 1) * (gridSize - 1) * 6;
            vertices = new Vector3[count];
            normals = new Vector3[count];
            cubeUV = new Color32[count];
            int v = 0;
            for (int y = 0; y <= gridSize; y++)
            {
                for (int x = 0; x <= gridSize; x++) SetVertex(v++, x, y, 0);
                for (int z = 1; z <= gridSize; z++) SetVertex(v++, gridSize, y, z);
                for (int x = gridSize - 1; x >= 0; x--) SetVertex(v++, x, y, gridSize);
                for (int z = gridSize - 1; z > 0; z--) SetVertex(v++, 0, y, z);
            }
            for (int z = 1; z < gridSize; z++)
                for (int x = 1; x < gridSize; x++) SetVertex(v++, x, gridSize, z);
            for (int z = 1; z < gridSize; z++)
                for (int x = 1; x < gridSize; x++) SetVertex(v++, x, 0, z);

            var trianglesZ = new int[gridSize * gridSize * 12];
            var trianglesX = new int[gridSize * gridSize * 12];
            var trianglesY = new int[gridSize * gridSize * 12];
            int t = 0;
            for (int y = 0; y < gridSize; y++)
                for (int x = 0; x < gridSize; x++)
                {
                    t = SetQuad(trianglesZ, t, new Vector3Int(x, y, 0), Vector3Int.right, Vector3Int.up);
                    t = SetQuad(trianglesZ, t, new Vector3Int(x + 1, y, gridSize), Vector3Int.left, Vector3Int.up);
                }
            t = 0;
            for (int y = 0; y < gridSize; y++)
                for (int z = 0; z < gridSize; z++)
                {
                    t = SetQuad(trianglesX, t, new Vector3Int(gridSize, y, z), new Vector3Int(0, 0, 1), Vector3Int.up);
                    t = SetQuad(trianglesX, t, new Vector3Int(0, y, z + 1), new Vector3Int(0, 0, -1), Vector3Int.up);
                }
            t = 0;
            for (int z = 0; z < gridSize; z++)
                for (int x = 0; x < gridSize; x++)
                {
                    t = SetQuad(trianglesY, t, new Vector3Int(x, gridSize, z), Vector3Int.right, new Vector3Int(0, 0, 1));
                    t = SetQuad(trianglesY, t, new Vector3Int(x + 1, 0, z), Vector3Int.left, new Vector3Int(0, 0, 1));
                }
            Mesh = new Mesh { name = "Cube Sphere", indexFormat = IndexFormat.UInt32 };
            Mesh.vertices = vertices;
            Mesh.normals = normals;
            Mesh.colors32 = cubeUV;
            Mesh.subMeshCount = 3;
            Mesh.SetTriangles(trianglesZ, 0);
            Mesh.SetTriangles(trianglesX, 1);
            Mesh.SetTriangles(trianglesY, 2);
            Mesh.RecalculateBounds();
            GetComponent<MeshFilter>().sharedMesh = Mesh;
            CreateColliders();
        }

        void SetVertex(int i, int x, int y, int z)
        {
            Vector3 v = new Vector3(x, y, z) * 2f / gridSize - Vector3.one;
            float x2 = v.x * v.x;
            float y2 = v.y * v.y;
            float z2 = v.z * v.z;
            Vector3 s;
            s.x = v.x * Mathf.Sqrt(1f - y2 / 2f - z2 / 2f + y2 * z2 / 3f);
            s.y = v.y * Mathf.Sqrt(1f - x2 / 2f - z2 / 2f + x2 * z2 / 3f);
            s.z = v.z * Mathf.Sqrt(1f - x2 / 2f - y2 / 2f + x2 * y2 / 3f);
            if (useNormalizedMapping) s = v.normalized;
            normals[i] = s;
            vertices[i] = normals[i] * radius;
            cubeUV[i] = new Color32((byte)x, (byte)y, (byte)z, 0);
            indices.Add(new Vector3Int(x, y, z), i);
        }

        int SetQuad(int[] triangles, int t, Vector3Int origin, Vector3Int right, Vector3Int up)
        {
            int a = indices[origin], b = indices[origin + right];
            int c = indices[origin + up], d = indices[origin + right + up];
            triangles[t] = a;
            triangles[t + 1] = triangles[t + 4] = c;
            triangles[t + 2] = triangles[t + 3] = b;
            triangles[t + 5] = d;
            return t + 6;
        }

        void CreateColliders()
        {
            SphereCollider sphere = GetComponent<SphereCollider>();
            if (sphere == null) sphere = gameObject.AddComponent<SphereCollider>();
            sphere.center = Vector3.zero;
            sphere.radius = radius;
        }

        void OnDrawGizmos()
        {
            if (vertices == null) return;
            Gizmos.color = Color.black;
            foreach (Vector3 vertex in vertices) Gizmos.DrawSphere(transform.TransformPoint(vertex), radius * 0.012f);
        }

        void OnDestroy() { if (Mesh != null) DestroyImmediate(Mesh); }
    }
}
