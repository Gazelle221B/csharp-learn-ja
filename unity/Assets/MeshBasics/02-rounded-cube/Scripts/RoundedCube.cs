// Adapted from Jasper Flick, Catlike Coding Rounded Cube. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.MeshBasics.RoundedCube
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class RoundedCube : MonoBehaviour
    {
        [Range(2, 255)] public int xSize = 6, ySize = 4, zSize = 5;
        [Min(0.01f)] public float roundness = 1f;
        public Mesh Mesh { get; private set; }
        readonly List<Collider> generatedColliders = new List<Collider>();
        readonly Dictionary<Vector3Int, int> indices = new Dictionary<Vector3Int, int>();
        Vector3[] vertices, normals;
        Color32[] cubeUV;

        void Awake() { if (Mesh == null) Generate(); }

        public void Generate()
        {
            xSize = Mathf.Clamp(xSize, 2, 255);
            ySize = Mathf.Clamp(ySize, 2, 255);
            zSize = Mathf.Clamp(zSize, 2, 255);
            roundness = Mathf.Clamp(roundness, 0.01f, Mathf.Min(xSize, Mathf.Min(ySize, zSize)) * 0.5f - 0.001f);
            if (Mesh != null) DestroyImmediate(Mesh);
            foreach (Collider collider in generatedColliders) if (collider != null) DestroyImmediate(collider);
            generatedColliders.Clear();
            indices.Clear();
            int count = 8 + (xSize + ySize + zSize - 3) * 4 +
                ((xSize - 1) * (ySize - 1) + (xSize - 1) * (zSize - 1) + (ySize - 1) * (zSize - 1)) * 2;
            vertices = new Vector3[count];
            normals = new Vector3[count];
            cubeUV = new Color32[count];
            int v = 0;
            for (int y = 0; y <= ySize; y++)
            {
                for (int x = 0; x <= xSize; x++) SetVertex(v++, x, y, 0);
                for (int z = 1; z <= zSize; z++) SetVertex(v++, xSize, y, z);
                for (int x = xSize - 1; x >= 0; x--) SetVertex(v++, x, y, zSize);
                for (int z = zSize - 1; z > 0; z--) SetVertex(v++, 0, y, z);
            }
            for (int z = 1; z < zSize; z++)
                for (int x = 1; x < xSize; x++) SetVertex(v++, x, ySize, z);
            for (int z = 1; z < zSize; z++)
                for (int x = 1; x < xSize; x++) SetVertex(v++, x, 0, z);

            var trianglesZ = new int[xSize * ySize * 12];
            var trianglesX = new int[zSize * ySize * 12];
            var trianglesY = new int[xSize * zSize * 12];
            int t = 0;
            for (int y = 0; y < ySize; y++)
                for (int x = 0; x < xSize; x++)
                {
                    t = SetQuad(trianglesZ, t, new Vector3Int(x, y, 0), Vector3Int.right, Vector3Int.up);
                    t = SetQuad(trianglesZ, t, new Vector3Int(x + 1, y, zSize), Vector3Int.left, Vector3Int.up);
                }
            t = 0;
            for (int y = 0; y < ySize; y++)
                for (int z = 0; z < zSize; z++)
                {
                    t = SetQuad(trianglesX, t, new Vector3Int(xSize, y, z), new Vector3Int(0, 0, 1), Vector3Int.up);
                    t = SetQuad(trianglesX, t, new Vector3Int(0, y, z + 1), new Vector3Int(0, 0, -1), Vector3Int.up);
                }
            t = 0;
            for (int z = 0; z < zSize; z++)
                for (int x = 0; x < xSize; x++)
                {
                    t = SetQuad(trianglesY, t, new Vector3Int(x, ySize, z), Vector3Int.right, new Vector3Int(0, 0, 1));
                    t = SetQuad(trianglesY, t, new Vector3Int(x + 1, 0, z), Vector3Int.left, new Vector3Int(0, 0, 1));
                }
            Mesh = new Mesh { name = "Rounded Cube", indexFormat = IndexFormat.UInt32 };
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

        void SetVertex(int index, int x, int y, int z)
        {
            var point = new Vector3(x, y, z);
            var inner = new Vector3(Mathf.Clamp(x, roundness, xSize - roundness),
                Mathf.Clamp(y, roundness, ySize - roundness), Mathf.Clamp(z, roundness, zSize - roundness));
            normals[index] = (point - inner).normalized;
            vertices[index] = inner + normals[index] * roundness;
            cubeUV[index] = new Color32((byte)x, (byte)y, (byte)z, 0);
            indices.Add(new Vector3Int(x, y, z), index);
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
            var size = new Vector3(xSize, ySize, zSize);
            Vector3 center = size * 0.5f;
            for (int axis = 0; axis < 3; axis++)
            {
                BoxCollider box = gameObject.AddComponent<BoxCollider>();
                generatedColliders.Add(box);
                Vector3 boxSize = size - Vector3.one * (2f * roundness);
                boxSize[axis] = size[axis];
                box.center = center;
                box.size = boxSize;
                int second = (axis + 1) % 3, third = (axis + 2) % 3;
                for (int a = 0; a < 2; a++)
                    for (int b = 0; b < 2; b++)
                    {
                        CapsuleCollider capsule = gameObject.AddComponent<CapsuleCollider>();
                        generatedColliders.Add(capsule);
                        Vector3 position = center;
                        position[second] = a == 0 ? roundness : size[second] - roundness;
                        position[third] = b == 0 ? roundness : size[third] - roundness;
                        capsule.center = position;
                        capsule.direction = axis;
                        capsule.radius = roundness;
                        capsule.height = size[axis];
                    }
            }
        }

        void OnDrawGizmos()
        {
            if (vertices == null) return;
            Gizmos.color = Color.black;
            foreach (Vector3 vertex in vertices) Gizmos.DrawSphere(transform.TransformPoint(vertex), 0.04f);
        }

        void OnDestroy() { if (Mesh != null) DestroyImmediate(Mesh); }
    }
}
