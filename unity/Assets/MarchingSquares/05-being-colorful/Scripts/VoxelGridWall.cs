// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    // Builds the vertical wall of ONE fill state, only where that state borders an empty voxel.
    // Each edge crossing becomes a vertex pair: index k at z = bottom and index k + 1 at z = top.
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class VoxelGridWall : MonoBehaviour
    {
        // The surface lies at z = 0 and faces the camera at -Z, so the wall extends away from it into +Z.
        public float bottom = 0.25f, top = 0f;

        Mesh mesh;
        List<Vector3> vertices;
        List<Vector3> normals;
        List<int> triangles;
        // Same slot layout as the surface row caches; only the odd (edge) slots are used.
        int[] xEdgesMin, xEdgesMax;
        int yEdgeMin, yEdgeMax;

        public Mesh Mesh => mesh;

        public void Initialize(int resolution, float depth, Material material = null)
        {
            bottom = Mathf.Max(0.01f, depth);
            top = 0f;
            if (material != null)
            {
                GetComponent<MeshRenderer>().sharedMaterial = material;
            }
            mesh = new Mesh { name = "VoxelGridWall Mesh" };
            GetComponent<MeshFilter>().sharedMesh = mesh;
            vertices = new List<Vector3>();
            normals = new List<Vector3>();
            triangles = new List<int>();
            xEdgesMin = new int[resolution * 2 + 1];
            xEdgesMax = new int[resolution * 2 + 1];
        }

        public void Clear()
        {
            vertices.Clear();
            normals.Clear();
            triangles.Clear();
            mesh.Clear();
        }

        public void Apply()
        {
            mesh.SetVertices(vertices);
            mesh.SetNormals(normals);
            mesh.SetTriangles(triangles, 0);
            mesh.RecalculateBounds();
        }

        int AddPair(Vector2 point, Vector3 normal)
        {
            int index = vertices.Count;
            vertices.Add(new Vector3(point.x, point.y, bottom));
            vertices.Add(new Vector3(point.x, point.y, top));
            normals.Add(normal);
            normals.Add(normal);
            return index;
        }

        // Convenience overloads: an edge without a crossing (float.MinValue) adds no vertex pair.
        public void CacheXEdge(int i, Voxel voxel)
        {
            if (voxel.xEdge == float.MinValue) return;
            CacheXEdge(i, voxel.XEdgePoint, voxel.xNormal);
        }

        public void CacheXEdge(int i, Vector2 point, Vector2 normal)
        {
            xEdgesMax[i + 1] = AddPair(point, normal);
        }

        public void CacheYEdge(Voxel voxel)
        {
            if (voxel.yEdge == float.MinValue) return;
            CacheYEdge(voxel.YEdgePoint, voxel.yNormal);
        }

        public void CacheYEdge(Vector2 point, Vector2 normal)
        {
            yEdgeMax = AddPair(point, normal);
        }

        public void PrepareCacheForNextCell()
        {
            yEdgeMin = yEdgeMax;
        }

        public void PrepareCacheForNextRow()
        {
            int[] swap = xEdgesMin;
            xEdgesMin = xEdgesMax;
            xEdgesMax = swap;
        }

        // One wall quad from crossing a to crossing b. Travelling from a to b keeps the filled
        // area on the right, so the front face (clockwise in Unity) points outward to the left.
        void AddSection(int a, int b)
        {
            triangles.Add(a);
            triangles.Add(b);
            triangles.Add(b + 1);
            triangles.Add(a);
            triangles.Add(b + 1);
            triangles.Add(a + 1);
        }

        // A sharp corner gets two vertex pairs at the same position: one with the normal of a,
        // one with the normal of b. The light then changes abruptly at the corner instead of blurring.
        void AddSection(int a, int b, Vector2 extraPoint)
        {
            AddHalfSection(a, extraPoint);
            AddHalfSection(extraPoint, b);
        }

        // A vertex pair at the extra point that copies the normal of an existing crossing.
        int AddPoint(Vector2 extraPoint, int normalIndex)
        {
            return AddPair(extraPoint, normals[normalIndex]);
        }

        // Half a section: from crossing a to the extra point, or from the extra point to crossing a.
        // Used where only one of the two outline pieces of a corner borders empty space.
        void AddHalfSection(int a, Vector2 extraPoint)
        {
            AddSection(a, AddPoint(extraPoint, a));
        }

        void AddHalfSection(Vector2 extraPoint, int a)
        {
            AddSection(AddPoint(extraPoint, a), a);
        }

        // Edge names: AB = bottom (xEdgesMin[i + 1]), CD = top (xEdgesMax[i + 1]),
        // AC = left (yEdgeMin), BD = right (yEdgeMax).
        int AB(int i) => xEdgesMin[i + 1];
        int CD(int i) => xEdgesMax[i + 1];

        public void AddABAC(int i) => AddSection(AB(i), yEdgeMin);
        public void AddABAC(int i, Vector2 extraVertex) => AddSection(AB(i), yEdgeMin, extraVertex);
        public void AddABBD(int i) => AddSection(AB(i), yEdgeMax);
        public void AddABBD(int i, Vector2 extraVertex) => AddSection(AB(i), yEdgeMax, extraVertex);
        public void AddABCD(int i) => AddSection(AB(i), CD(i));
        public void AddABCD(int i, Vector2 extraVertex) => AddSection(AB(i), CD(i), extraVertex);

        public void AddACAB(int i) => AddSection(yEdgeMin, AB(i));
        public void AddACAB(int i, Vector2 extraVertex) => AddSection(yEdgeMin, AB(i), extraVertex);
        public void AddACBD(int i) => AddSection(yEdgeMin, yEdgeMax);
        public void AddACBD(int i, Vector2 extraVertex) => AddSection(yEdgeMin, yEdgeMax, extraVertex);
        public void AddACCD(int i) => AddSection(yEdgeMin, CD(i));
        public void AddACCD(int i, Vector2 extraVertex) => AddSection(yEdgeMin, CD(i), extraVertex);

        public void AddBDAB(int i) => AddSection(yEdgeMax, AB(i));
        public void AddBDAB(int i, Vector2 extraVertex) => AddSection(yEdgeMax, AB(i), extraVertex);
        public void AddBDAC(int i) => AddSection(yEdgeMax, yEdgeMin);
        public void AddBDAC(int i, Vector2 extraVertex) => AddSection(yEdgeMax, yEdgeMin, extraVertex);
        public void AddBDCD(int i) => AddSection(yEdgeMax, CD(i));
        public void AddBDCD(int i, Vector2 extraVertex) => AddSection(yEdgeMax, CD(i), extraVertex);

        public void AddCDAB(int i) => AddSection(CD(i), AB(i));
        public void AddCDAB(int i, Vector2 extraVertex) => AddSection(CD(i), AB(i), extraVertex);
        public void AddCDAC(int i) => AddSection(CD(i), yEdgeMin);
        public void AddCDAC(int i, Vector2 extraVertex) => AddSection(CD(i), yEdgeMin, extraVertex);
        public void AddCDBD(int i) => AddSection(CD(i), yEdgeMax);
        public void AddCDBD(int i, Vector2 extraVertex) => AddSection(CD(i), yEdgeMax, extraVertex);

        // Half walls: "From" runs from the edge crossing to the extra point, "To" from the extra point to it.
        public void AddFromAB(int i, Vector2 extraVertex) => AddHalfSection(AB(i), extraVertex);
        public void AddToAB(int i, Vector2 extraVertex) => AddHalfSection(extraVertex, AB(i));
        public void AddFromAC(int i, Vector2 extraVertex) => AddHalfSection(yEdgeMin, extraVertex);
        public void AddToAC(int i, Vector2 extraVertex) => AddHalfSection(extraVertex, yEdgeMin);
        public void AddFromBD(int i, Vector2 extraVertex) => AddHalfSection(yEdgeMax, extraVertex);
        public void AddToBD(int i, Vector2 extraVertex) => AddHalfSection(extraVertex, yEdgeMax);
        public void AddFromCD(int i, Vector2 extraVertex) => AddHalfSection(CD(i), extraVertex);
        public void AddToCD(int i, Vector2 extraVertex) => AddHalfSection(extraVertex, CD(i));

        void OnDestroy()
        {
            if (mesh != null) DestroyImmediate(mesh);
        }
    }
}
