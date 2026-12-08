// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    // Builds the flat top surface of ONE fill state at z = 0. Every polygon is clockwise as seen from -Z.
    // VoxelGrid only hands it the corners of its own state and the edge crossings next to them.
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class VoxelGridSurface : MonoBehaviour
    {
        Mesh mesh;
        List<Vector3> vertices;
        List<Vector3> normals;
        List<int> triangles;
        // Even slots: corners. Odd slots: horizontal edge crossings.
        int[] rowCacheMin, rowCacheMax;
        // Vertical edge crossings on the left and right side of the current cell.
        int edgeCacheMin, edgeCacheMax;

        public Mesh Mesh => mesh;

        public void Initialize(int resolution, Material material = null)
        {
            if (material != null)
            {
                GetComponent<MeshRenderer>().sharedMaterial = material;
            }
            mesh = new Mesh { name = "VoxelGridSurface Mesh" };
            GetComponent<MeshFilter>().sharedMesh = mesh;
            vertices = new List<Vector3>();
            normals = new List<Vector3>();
            triangles = new List<int>();
            rowCacheMax = new int[resolution * 2 + 1];
            rowCacheMin = new int[resolution * 2 + 1];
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

        int AddVertex(Vector2 point)
        {
            vertices.Add(new Vector3(point.x, point.y, 0f));
            normals.Add(Vector3.back);
            return vertices.Count - 1;
        }

        // VoxelGrid only calls the corner methods for voxels whose state matches this surface.
        public void CacheFirstCorner(Voxel voxel)
        {
            rowCacheMax[0] = AddVertex(voxel.position);
        }

        public void CacheNextCorner(int i, Voxel voxel)
        {
            rowCacheMax[i + 2] = AddVertex(voxel.position);
        }

        public void CacheXEdge(int i, Vector2 point)
        {
            rowCacheMax[i + 1] = AddVertex(point);
        }

        public void CacheYEdge(Vector2 point)
        {
            edgeCacheMax = AddVertex(point);
        }

        public void PrepareCacheForNextCell()
        {
            edgeCacheMin = edgeCacheMax;
        }

        public void PrepareCacheForNextRow()
        {
            int[] rowSwap = rowCacheMin;
            rowCacheMin = rowCacheMax;
            rowCacheMax = rowSwap;
        }

        // A = rowCacheMin[i], B = rowCacheMin[i + 2], C = rowCacheMax[i], D = rowCacheMax[i + 2]
        // bottom (AB) = rowCacheMin[i + 1], top (CD) = rowCacheMax[i + 1]
        // left (AC) = edgeCacheMin, right (BD) = edgeCacheMax

        public void AddTriangleA(int i) => AddTriangle(rowCacheMin[i], edgeCacheMin, rowCacheMin[i + 1]);
        public void AddTriangleB(int i) => AddTriangle(rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMax);
        public void AddTriangleC(int i) => AddTriangle(rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMin);
        public void AddTriangleD(int i) => AddTriangle(rowCacheMax[i + 2], edgeCacheMax, rowCacheMax[i + 1]);

        public void AddQuadA(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], edgeCacheMin);
        public void AddQuadB(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMin[i + 1]);
        public void AddQuadC(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 1]);
        public void AddQuadD(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), rowCacheMax[i + 1], rowCacheMax[i + 2], edgeCacheMax);

        public void AddQuadAB(int i) => AddQuad(rowCacheMin[i], edgeCacheMin, edgeCacheMax, rowCacheMin[i + 2]);
        public void AddQuadAC(int i) => AddQuad(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1], rowCacheMin[i + 1]);
        public void AddQuadBD(int i) => AddQuad(rowCacheMin[i + 1], rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i + 2]);
        public void AddQuadCD(int i) => AddQuad(edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax);
        public void AddQuadABCD(int i) => AddQuad(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 2], rowCacheMin[i + 2]);

        public void AddPentagonAB(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMin[i], edgeCacheMin);
        public void AddPentagonAC(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1]);
        public void AddPentagonBD(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i + 1]);
        public void AddPentagonCD(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax);

        public void AddPentagonABC(int i) =>
            AddPentagon(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMax, rowCacheMin[i + 2]);
        public void AddPentagonABD(int i) =>
            AddPentagon(rowCacheMin[i + 2], rowCacheMin[i], edgeCacheMin, rowCacheMax[i + 1], rowCacheMax[i + 2]);
        public void AddPentagonACD(int i) =>
            AddPentagon(rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax, rowCacheMin[i + 1], rowCacheMin[i]);
        public void AddPentagonBCD(int i) =>
            AddPentagon(rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMin, rowCacheMax[i]);

        public void AddHexagonABC(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1]);
        public void AddHexagonABD(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i], edgeCacheMin);
        public void AddHexagonACD(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax);
        public void AddHexagonBCD(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i + 1]);

        public void AddQuadBCToA(int i) => AddQuad(rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMin, rowCacheMax[i]);
        public void AddPentagonBCToA(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMin[i + 2], rowCacheMin[i + 1]);
        public void AddQuadBCToD(int i) => AddQuad(rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMax, rowCacheMin[i + 2]);
        public void AddPentagonBCToD(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMax[i], rowCacheMax[i + 1]);

        public void AddQuadADToB(int i) => AddQuad(rowCacheMin[i], rowCacheMax[i + 2], edgeCacheMax, rowCacheMin[i + 1]);
        public void AddPentagonADToB(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], rowCacheMax[i + 2], edgeCacheMax);
        public void AddQuadADToC(int i) => AddQuad(rowCacheMin[i], edgeCacheMin, rowCacheMax[i + 1], rowCacheMax[i + 2]);
        public void AddPentagonADToC(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i], edgeCacheMin);

        void AddTriangle(int a, int b, int c)
        {
            triangles.Add(a);
            triangles.Add(b);
            triangles.Add(c);
        }

        void AddQuad(int a, int b, int c, int d)
        {
            AddTriangle(a, b, c);
            AddTriangle(a, c, d);
        }

        void AddPentagon(int a, int b, int c, int d, int e)
        {
            AddTriangle(a, b, c);
            AddTriangle(a, c, d);
            AddTriangle(a, d, e);
        }

        void AddHexagon(int a, int b, int c, int d, int e, int f)
        {
            AddTriangle(a, b, c);
            AddTriangle(a, c, d);
            AddTriangle(a, d, e);
            AddTriangle(a, e, f);
        }

        void OnDestroy()
        {
            if (mesh != null) DestroyImmediate(mesh);
        }
    }
}
