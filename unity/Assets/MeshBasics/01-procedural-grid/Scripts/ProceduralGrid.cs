// Adapted from Jasper Flick, Catlike Coding Procedural Grid. Code license: MIT-0.
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.MeshBasics.ProceduralGrid
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class ProceduralGrid : MonoBehaviour
    {
        [Min(1)] public int xSize = 10, ySize = 5;
        Vector3[] vertices;
        public Mesh Mesh { get; private set; }
        public Vector3[] Vertices => vertices;

        void Awake() { if (Mesh == null) Generate(); }

        public void Generate()
        {
            xSize = Mathf.Clamp(xSize, 1, 255);
            ySize = Mathf.Clamp(ySize, 1, 255);
            if (Mesh != null) DestroyImmediate(Mesh);
            Mesh = new Mesh { name = "Procedural Grid", indexFormat = IndexFormat.UInt32 };
            vertices = new Vector3[(xSize + 1) * (ySize + 1)];
            var uv = new Vector2[vertices.Length];
            var tangents = new Vector4[vertices.Length];
            for (int y = 0, i = 0; y <= ySize; y++)
                for (int x = 0; x <= xSize; x++, i++)
                {
                    vertices[i] = new Vector3(x, y, 0f);
                    uv[i] = new Vector2((float)x / xSize, (float)y / ySize);
                    tangents[i] = new Vector4(1f, 0f, 0f, -1f);
                }
            var triangles = new int[xSize * ySize * 6];
            for (int y = 0, t = 0; y < ySize; y++)
                for (int x = 0; x < xSize; x++, t += 6)
                {
                    int i = x + y * (xSize + 1);
                    triangles[t] = i;
                    triangles[t + 1] = i + xSize + 1;
                    triangles[t + 2] = triangles[t + 3] = i + 1;
                    triangles[t + 4] = i + xSize + 1;
                    triangles[t + 5] = i + xSize + 2;
                }
            Mesh.vertices = vertices;
            Mesh.triangles = triangles;
            Mesh.uv = uv;
            Mesh.tangents = tangents;
            Mesh.RecalculateNormals();
            GetComponent<MeshFilter>().sharedMesh = Mesh;
        }

        void OnDrawGizmos()
        {
            if (vertices == null) return;
            Gizmos.color = Color.black;
            foreach (Vector3 vertex in vertices) Gizmos.DrawSphere(transform.TransformPoint(vertex), 0.06f);
        }

        void OnDestroy() { if (Mesh != null) DestroyImmediate(Mesh); }
    }
}
