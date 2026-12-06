using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.HexMap.CreatingAHexagonalGrid
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer), typeof(MeshCollider))]
    public sealed class HexMesh : MonoBehaviour
    {
        public Mesh Mesh { get; private set; }
        readonly List<Vector3> vertices = new();
        readonly List<int> triangles = new();
        readonly List<Color> colors = new();
        public void Triangulate(HexCell[] cells)
        {
            if (Mesh == null)
            {
                Mesh = new Mesh { name = "Hex Grid", indexFormat = IndexFormat.UInt32 };
                GetComponent<MeshFilter>().sharedMesh = Mesh;
            }
            Mesh.Clear();
            vertices.Clear();
            triangles.Clear();
            colors.Clear();
            foreach (HexCell cell in cells) Triangulate(cell);
            Mesh.SetVertices(vertices);
            Mesh.SetTriangles(triangles, 0);
            Mesh.SetColors(colors);
            Mesh.RecalculateNormals();
            Mesh.RecalculateBounds();
            GetComponent<MeshCollider>().sharedMesh = null;
            GetComponent<MeshCollider>().sharedMesh = Mesh;
        }
        void Triangulate(HexCell cell)
        {
            for (int direction = 0; direction < 6; direction++)
                AddTriangle(cell.Position, cell.Position + HexMetrics.GetCorner(direction),
                    cell.Position + HexMetrics.GetCorner(direction + 1), cell.Color, cell.Color, cell.Color);
        }

        void AddTriangle(Vector3 a, Vector3 b, Vector3 c, Color ca, Color cb, Color cc)
        {
            int start = vertices.Count;
            vertices.Add(a);
            vertices.Add(b);
            vertices.Add(c);
            triangles.Add(start);
            triangles.Add(start + 1);
            triangles.Add(start + 2);
            colors.Add(ca);
            colors.Add(cb);
            colors.Add(cc);
        }

        void OnDestroy()
        {
            if (Mesh != null) Destroy(Mesh);
        }
    }
}
