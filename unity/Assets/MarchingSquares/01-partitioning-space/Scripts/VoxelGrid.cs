// Adapted from Jasper Flick, Catlike Coding Marching Squares. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.PartitioningSpace
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class VoxelGrid : MonoBehaviour
    {
        public int resolution = 8;
        public float size = 1f;
        public bool showVoxelMarkers = true;
        public VoxelGrid xNeighbor, yNeighbor, xyNeighbor;

        Voxel[] voxels;
        MeshRenderer[] voxelMarkers;
        Mesh mesh;
        List<Vector3> vertices;
        List<int> triangles;
        Voxel dummyX, dummyY, dummyT;
        float voxelSize, gridSize;
        Material filledMarkerMaterial, emptyMarkerMaterial;
        Mesh markerMesh;

        public Mesh Mesh => mesh;
        public Voxel[] Voxels => voxels;
        public float VoxelSize => voxelSize;

        public void Initialize(int resolution, float size, Material surfaceMaterial = null,
            Material filledMaterial = null, Material emptyMaterial = null, Mesh sharedMarkerMesh = null)
        {
            this.resolution = Mathf.Max(1, resolution);
            this.size = Mathf.Max(0.01f, size);
            gridSize = this.size;
            voxelSize = gridSize / this.resolution;
            voxels = new Voxel[this.resolution * this.resolution];
            dummyX = new Voxel();
            dummyY = new Voxel();
            dummyT = new Voxel();

            if (surfaceMaterial != null)
            {
                GetComponent<MeshRenderer>().sharedMaterial = surfaceMaterial;
            }

            filledMarkerMaterial = filledMaterial;
            emptyMarkerMaterial = emptyMaterial;
            markerMesh = sharedMarkerMesh;

            for (int i = 0, y = 0; y < this.resolution; y++)
            {
                for (int x = 0; x < this.resolution; x++, i++)
                {
                    voxels[i] = new Voxel(x, y, voxelSize);
                }
            }

            if (showVoxelMarkers && filledMarkerMaterial != null && emptyMarkerMaterial != null && markerMesh != null)
            {
                CreateVoxelMarkers();
            }

            mesh = new Mesh { name = "VoxelGrid Mesh" };
            GetComponent<MeshFilter>().sharedMesh = mesh;
            vertices = new List<Vector3>();
            triangles = new List<int>();
            Refresh();
        }

        void CreateVoxelMarkers()
        {
            voxelMarkers = new MeshRenderer[voxels.Length];
            float dotScale = voxelSize * 0.16f;
            for (int i = 0; i < voxels.Length; i++)
            {
                var marker = new GameObject("Voxel Marker", typeof(MeshFilter), typeof(MeshRenderer));
                marker.transform.SetParent(transform, false);
                marker.transform.localPosition = new Vector3(voxels[i].position.x, voxels[i].position.y, -0.01f);
                marker.transform.localScale = new Vector3(dotScale, dotScale, 1f);
                marker.GetComponent<MeshFilter>().sharedMesh = markerMesh;
                voxelMarkers[i] = marker.GetComponent<MeshRenderer>();
            }
        }

        public void SetVoxelMarkersVisible(bool visible)
        {
            showVoxelMarkers = visible;
            if (voxelMarkers == null) return;
            for (int i = 0; i < voxelMarkers.Length; i++)
            {
                if (voxelMarkers[i] != null) voxelMarkers[i].enabled = visible;
            }
        }

        public void Apply(VoxelStencil stencil)
        {
            int xStart = stencil.XStart;
            if (xStart < 0) xStart = 0;
            int xEnd = stencil.XEnd;
            if (xEnd >= resolution) xEnd = resolution - 1;
            int yStart = stencil.YStart;
            if (yStart < 0) yStart = 0;
            int yEnd = stencil.YEnd;
            if (yEnd >= resolution) yEnd = resolution - 1;

            for (int y = yStart; y <= yEnd; y++)
            {
                int i = y * resolution + xStart;
                for (int x = xStart; x <= xEnd; x++, i++)
                {
                    voxels[i].state = stencil.Apply(x, y, voxels[i].state);
                }
            }
            Refresh();
        }

        public void SetVoxelState(int x, int y, bool state)
        {
            voxels[y * resolution + x].state = state;
        }

        public void Refresh()
        {
            UpdateVoxelMarkers();
            Triangulate();
        }

        void UpdateVoxelMarkers()
        {
            if (voxelMarkers == null) return;
            for (int i = 0; i < voxels.Length; i++)
            {
                voxelMarkers[i].sharedMaterial = voxels[i].state ? filledMarkerMaterial : emptyMarkerMaterial;
            }
        }

        public void Triangulate()
        {
            vertices.Clear();
            triangles.Clear();
            mesh.Clear();

            TriangulateCellRows();
            if (yNeighbor != null)
            {
                TriangulateGapRow();
            }

            mesh.SetVertices(vertices);
            mesh.SetTriangles(triangles, 0);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
        }

        void TriangulateCellRows()
        {
            int cells = resolution - 1;
            for (int i = 0, y = 0; y < cells; y++, i++)
            {
                for (int x = 0; x < cells; x++, i++)
                {
                    TriangulateCell(
                        voxels[i],
                        voxels[i + 1],
                        voxels[i + resolution],
                        voxels[i + resolution + 1]);
                }
                if (xNeighbor != null)
                {
                    TriangulateGapCell(i);
                }
            }
        }

        void TriangulateGapCell(int i)
        {
            dummyX.BecomeXDummyOf(xNeighbor.voxels[i - (resolution - 1)], gridSize);
            dummyT.BecomeXDummyOf(xNeighbor.voxels[i + 1], gridSize);
            TriangulateCell(voxels[i], dummyX, voxels[i + resolution], dummyT);
        }

        void TriangulateGapRow()
        {
            int cells = resolution - 1;
            int offset = cells * resolution;
            for (int x = 0; x < cells; x++)
            {
                dummyY.BecomeYDummyOf(yNeighbor.voxels[x], gridSize);
                dummyT.BecomeYDummyOf(yNeighbor.voxels[x + 1], gridSize);
                TriangulateCell(voxels[x + offset], voxels[x + offset + 1], dummyY, dummyT);
            }
            if (xNeighbor != null && xyNeighbor != null)
            {
                dummyX.BecomeXDummyOf(xNeighbor.voxels[offset], gridSize);
                dummyY.BecomeYDummyOf(yNeighbor.voxels[cells], gridSize);
                dummyT.BecomeXYDummyOf(xyNeighbor.voxels[0], gridSize);
                TriangulateCell(voxels[voxels.Length - 1], dummyX, dummyY, dummyT);
            }
        }

        void TriangulateCell(Voxel a, Voxel b, Voxel c, Voxel d)
        {
            int cellType = 0;
            if (a.state) cellType |= 1;
            if (b.state) cellType |= 2;
            if (c.state) cellType |= 4;
            if (d.state) cellType |= 8;

            switch (cellType)
            {
                case 0:
                    return;
                case 1:
                    AddTriangle(a.position, a.yEdgePosition, a.xEdgePosition);
                    break;
                case 2:
                    AddTriangle(b.position, a.xEdgePosition, b.yEdgePosition);
                    break;
                case 3:
                    AddQuad(a.position, a.yEdgePosition, b.yEdgePosition, b.position);
                    break;
                case 4:
                    AddTriangle(c.position, c.xEdgePosition, a.yEdgePosition);
                    break;
                case 5:
                    AddQuad(a.position, c.position, c.xEdgePosition, a.xEdgePosition);
                    break;
                case 6:
                    AddTriangle(b.position, a.xEdgePosition, b.yEdgePosition);
                    AddTriangle(c.position, c.xEdgePosition, a.yEdgePosition);
                    break;
                case 7:
                    AddPentagon(a.position, c.position, c.xEdgePosition, b.yEdgePosition, b.position);
                    break;
                case 8:
                    AddTriangle(d.position, b.yEdgePosition, c.xEdgePosition);
                    break;
                case 9:
                    AddTriangle(a.position, a.yEdgePosition, a.xEdgePosition);
                    AddTriangle(d.position, b.yEdgePosition, c.xEdgePosition);
                    break;
                case 10:
                    AddQuad(a.xEdgePosition, c.xEdgePosition, d.position, b.position);
                    break;
                case 11:
                    AddPentagon(b.position, a.position, a.yEdgePosition, c.xEdgePosition, d.position);
                    break;
                case 12:
                    AddQuad(a.yEdgePosition, c.position, d.position, b.yEdgePosition);
                    break;
                case 13:
                    AddPentagon(c.position, d.position, b.yEdgePosition, a.xEdgePosition, a.position);
                    break;
                case 14:
                    AddPentagon(d.position, b.position, a.xEdgePosition, a.yEdgePosition, c.position);
                    break;
                case 15:
                    AddQuad(a.position, c.position, d.position, b.position);
                    break;
            }
        }

        void AddTriangle(Vector3 a, Vector3 b, Vector3 c)
        {
            int vertexIndex = vertices.Count;
            vertices.Add(a);
            vertices.Add(b);
            vertices.Add(c);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 1);
            triangles.Add(vertexIndex + 2);
        }

        void AddQuad(Vector3 a, Vector3 b, Vector3 c, Vector3 d)
        {
            int vertexIndex = vertices.Count;
            vertices.Add(a);
            vertices.Add(b);
            vertices.Add(c);
            vertices.Add(d);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 1);
            triangles.Add(vertexIndex + 2);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 2);
            triangles.Add(vertexIndex + 3);
        }

        void AddPentagon(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector3 e)
        {
            int vertexIndex = vertices.Count;
            vertices.Add(a);
            vertices.Add(b);
            vertices.Add(c);
            vertices.Add(d);
            vertices.Add(e);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 1);
            triangles.Add(vertexIndex + 2);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 2);
            triangles.Add(vertexIndex + 3);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 3);
            triangles.Add(vertexIndex + 4);
        }

        void OnDestroy()
        {
            if (mesh != null) DestroyImmediate(mesh);
        }
    }
}
