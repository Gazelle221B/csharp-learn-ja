using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.HexMap.BlendingCellColors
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
            for (HexDirection direction = HexDirection.NE; direction <= HexDirection.NW; direction++)
            {
                Vector3 first = cell.Position + HexMetrics.GetFirstSolidCorner(direction);
                Vector3 second = cell.Position + HexMetrics.GetSecondSolidCorner(direction);
                AddTriangle(cell.Position, first, second, cell.Color, cell.Color, cell.Color);
                if (direction <= HexDirection.SE) TriangulateConnection(direction, cell, first, second);
            }
        }
        void TriangulateConnection(HexDirection direction, HexCell cell, Vector3 first, Vector3 second)
        {
            HexCell neighbor = cell.GetNeighbor(direction);
            if (neighbor == null) return;
            Vector3 bridge = HexMetrics.GetBridge(direction);
            Vector3 third = first + bridge;
            Vector3 fourth = second + bridge;
            AddQuad(first, second, third, fourth, cell.Color, neighbor.Color);
            HexCell next = cell.GetNeighbor(direction.Next());
            if (direction <= HexDirection.E && next != null)
                AddTriangle(second, fourth, second + HexMetrics.GetBridge(direction.Next()), cell.Color, neighbor.Color, next.Color);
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
        void AddQuad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Color near, Color far)
        {
            int start = vertices.Count;
            vertices.Add(a);
            vertices.Add(b);
            vertices.Add(c);
            vertices.Add(d);
            triangles.Add(start);
            triangles.Add(start + 2);
            triangles.Add(start + 1);
            triangles.Add(start + 1);
            triangles.Add(start + 2);
            triangles.Add(start + 3);
            colors.Add(near);
            colors.Add(near);
            colors.Add(far);
            colors.Add(far);
        }

        void OnDestroy()
        {
            if (Mesh != null) Destroy(Mesh);
        }
    }
}
