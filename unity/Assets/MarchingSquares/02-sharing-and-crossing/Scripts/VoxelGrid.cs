// Adapted from Jasper Flick, Catlike Coding Marching Squares 2. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.SharingAndCrossing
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
        int[] rowCacheMax, rowCacheMin;
        int edgeCacheMin, edgeCacheMax;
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
            rowCacheMax = new int[this.resolution * 2 + 1];
            rowCacheMin = new int[this.resolution * 2 + 1];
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
            int xStart = Mathf.FloorToInt(stencil.XStart / voxelSize);
            if (xStart < 0) xStart = 0;
            int xEnd = Mathf.FloorToInt(stencil.XEnd / voxelSize);
            if (xEnd >= resolution) xEnd = resolution - 1;
            int yStart = Mathf.FloorToInt(stencil.YStart / voxelSize);
            if (yStart < 0) yStart = 0;
            int yEnd = Mathf.FloorToInt(stencil.YEnd / voxelSize);
            if (yEnd >= resolution) yEnd = resolution - 1;

            if (xStart > resolution || yStart > resolution || xEnd < 0 || yEnd < 0)
            {
                return;
            }

            for (int y = yStart; y <= yEnd; y++)
            {
                int i = y * resolution + xStart;
                for (int x = xStart; x <= xEnd; x++, i++)
                {
                    stencil.Apply(voxels[i]);
                }
            }
            SetCrossings(stencil, xStart, xEnd, yStart, yEnd);
            Refresh();
        }

        void SetCrossings(VoxelStencil stencil, int xStart, int xEnd, int yStart, int yEnd)
        {
            bool crossHorizontalGap = false;
            bool includeLastVerticalRow = false;
            bool crossVerticalGap = false;

            if (xStart > 0)
            {
                xStart -= 1;
            }
            if (xEnd == resolution - 1)
            {
                xEnd -= 1;
                crossHorizontalGap = xNeighbor != null;
            }
            if (yStart > 0)
            {
                yStart -= 1;
            }
            if (yEnd == resolution - 1)
            {
                yEnd -= 1;
                includeLastVerticalRow = true;
                crossVerticalGap = yNeighbor != null;
            }

            Voxel a, b;
            for (int y = yStart; y <= yEnd; y++)
            {
                int i = y * resolution + xStart;
                b = voxels[i];
                for (int x = xStart; x <= xEnd; x++, i++)
                {
                    a = b;
                    b = voxels[i + 1];
                    stencil.SetHorizontalCrossing(a, b);
                    stencil.SetVerticalCrossing(a, voxels[i + resolution]);
                }
                stencil.SetVerticalCrossing(b, voxels[i + resolution]);
                if (crossHorizontalGap)
                {
                    dummyX.BecomeXDummyOf(xNeighbor.voxels[y * resolution], gridSize);
                    stencil.SetHorizontalCrossing(b, dummyX);
                }
            }

            if (includeLastVerticalRow)
            {
                int i = voxels.Length - resolution + xStart;
                b = voxels[i];
                for (int x = xStart; x <= xEnd; x++, i++)
                {
                    a = b;
                    b = voxels[i + 1];
                    stencil.SetHorizontalCrossing(a, b);
                    if (crossVerticalGap)
                    {
                        dummyY.BecomeYDummyOf(yNeighbor.voxels[x], gridSize);
                        stencil.SetVerticalCrossing(a, dummyY);
                    }
                }
                if (crossVerticalGap)
                {
                    dummyY.BecomeYDummyOf(yNeighbor.voxels[xEnd + 1], gridSize);
                    stencil.SetVerticalCrossing(b, dummyY);
                }
                if (crossHorizontalGap)
                {
                    dummyX.BecomeXDummyOf(xNeighbor.voxels[voxels.Length - resolution], gridSize);
                    stencil.SetHorizontalCrossing(b, dummyX);
                }
            }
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

            FillFirstRowCache();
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

        void FillFirstRowCache()
        {
            CacheFirstCorner(voxels[0]);
            int i;
            for (i = 0; i < resolution - 1; i++)
            {
                CacheNextEdgeAndCorner(i * 2, voxels[i], voxels[i + 1]);
            }
            if (xNeighbor != null)
            {
                dummyX.BecomeXDummyOf(xNeighbor.voxels[0], gridSize);
                CacheNextEdgeAndCorner(i * 2, voxels[i], dummyX);
            }
        }

        void CacheFirstCorner(Voxel voxel)
        {
            if (voxel.state)
            {
                rowCacheMax[0] = vertices.Count;
                vertices.Add(voxel.position);
            }
        }

        void CacheNextEdgeAndCorner(int i, Voxel xMin, Voxel xMax)
        {
            if (xMin.state != xMax.state)
            {
                rowCacheMax[i + 1] = vertices.Count;
                Vector3 p = xMin.xEdge != float.MinValue
                    ? (Vector3)xMin.XEdgePoint
                    : new Vector3((xMin.position.x + xMax.position.x) * 0.5f, xMin.position.y, 0f);
                vertices.Add(p);
            }
            if (xMax.state)
            {
                rowCacheMax[i + 2] = vertices.Count;
                vertices.Add(xMax.position);
            }
        }

        void CacheNextMiddleEdge(Voxel yMin, Voxel yMax)
        {
            edgeCacheMin = edgeCacheMax;
            if (yMin.state != yMax.state)
            {
                edgeCacheMax = vertices.Count;
                Vector3 p = yMin.yEdge != float.MinValue
                    ? (Vector3)yMin.YEdgePoint
                    : new Vector3(yMin.position.x, (yMin.position.y + yMax.position.y) * 0.5f, 0f);
                vertices.Add(p);
            }
        }

        void SwapRowCaches()
        {
            int[] rowSwap = rowCacheMin;
            rowCacheMin = rowCacheMax;
            rowCacheMax = rowSwap;
        }

        void TriangulateCellRows()
        {
            int cells = resolution - 1;
            for (int i = 0, y = 0; y < cells; y++, i++)
            {
                SwapRowCaches();
                CacheFirstCorner(voxels[i + resolution]);
                CacheNextMiddleEdge(voxels[i], voxels[i + resolution]);

                for (int x = 0; x < cells; x++, i++)
                {
                    Voxel a = voxels[i];
                    Voxel b = voxels[i + 1];
                    Voxel c = voxels[i + resolution];
                    Voxel d = voxels[i + resolution + 1];
                    int cacheIndex = x * 2;
                    CacheNextEdgeAndCorner(cacheIndex, c, d);
                    CacheNextMiddleEdge(b, d);
                    TriangulateCell(cacheIndex, a, b, c, d);
                }
                if (xNeighbor != null)
                {
                    TriangulateGapCell(i);
                }
            }
        }

        void TriangulateGapCell(int i)
        {
            Voxel dummySwap = dummyT;
            dummySwap.BecomeXDummyOf(xNeighbor.voxels[i + 1], gridSize);
            dummyT = dummyX;
            dummyX = dummySwap;
            int cacheIndex = (resolution - 1) * 2;
            CacheNextEdgeAndCorner(cacheIndex, voxels[i + resolution], dummyX);
            CacheNextMiddleEdge(dummyT, dummyX);
            TriangulateCell(cacheIndex, voxels[i], dummyT, voxels[i + resolution], dummyX);
        }

        void TriangulateGapRow()
        {
            dummyY.BecomeYDummyOf(yNeighbor.voxels[0], gridSize);
            int cells = resolution - 1;
            int offset = cells * resolution;
            SwapRowCaches();
            CacheFirstCorner(dummyY);
            CacheNextMiddleEdge(voxels[offset], dummyY);

            for (int x = 0; x < cells; x++)
            {
                Voxel dummySwap = dummyT;
                dummySwap.BecomeYDummyOf(yNeighbor.voxels[x + 1], gridSize);
                dummyT = dummyY;
                dummyY = dummySwap;
                int cacheIndex = x * 2;
                CacheNextEdgeAndCorner(cacheIndex, dummyT, dummyY);
                CacheNextMiddleEdge(voxels[x + offset + 1], dummyY);
                TriangulateCell(cacheIndex, voxels[x + offset], voxels[x + offset + 1], dummyT, dummyY);
            }
            if (xNeighbor != null && xyNeighbor != null)
            {
                dummyT.BecomeXYDummyOf(xyNeighbor.voxels[0], gridSize);
                int cacheIndex = cells * 2;
                CacheNextEdgeAndCorner(cacheIndex, dummyY, dummyT);
                CacheNextMiddleEdge(dummyX, dummyT);
                TriangulateCell(cacheIndex, voxels[voxels.Length - 1], dummyX, dummyY, dummyT);
            }
        }

        void TriangulateCell(int i, Voxel a, Voxel b, Voxel c, Voxel d)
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
                    AddTriangle(rowCacheMin[i], edgeCacheMin, rowCacheMin[i + 1]);
                    break;
                case 2:
                    AddTriangle(rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMax);
                    break;
                case 3:
                    AddQuad(rowCacheMin[i], edgeCacheMin, edgeCacheMax, rowCacheMin[i + 2]);
                    break;
                case 4:
                    AddTriangle(rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMin);
                    break;
                case 5:
                    AddQuad(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1], rowCacheMin[i + 1]);
                    break;
                case 6:
                    AddTriangle(rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMax);
                    AddTriangle(rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMin);
                    break;
                case 7:
                    AddPentagon(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMax, rowCacheMin[i + 2]);
                    break;
                case 8:
                    AddTriangle(rowCacheMax[i + 2], edgeCacheMax, rowCacheMax[i + 1]);
                    break;
                case 9:
                    AddTriangle(rowCacheMin[i], edgeCacheMin, rowCacheMin[i + 1]);
                    AddTriangle(rowCacheMax[i + 2], edgeCacheMax, rowCacheMax[i + 1]);
                    break;
                case 10:
                    AddQuad(rowCacheMin[i + 1], rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i + 2]);
                    break;
                case 11:
                    AddPentagon(rowCacheMin[i + 2], rowCacheMin[i], edgeCacheMin, rowCacheMax[i + 1], rowCacheMax[i + 2]);
                    break;
                case 12:
                    AddQuad(edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax);
                    break;
                case 13:
                    AddPentagon(rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax, rowCacheMin[i + 1], rowCacheMin[i]);
                    break;
                case 14:
                    AddPentagon(rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMin, rowCacheMax[i]);
                    break;
                case 15:
                    AddQuad(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 2], rowCacheMin[i + 2]);
                    break;
            }
        }

        void AddTriangle(int a, int b, int c)
        {
            triangles.Add(a);
            triangles.Add(b);
            triangles.Add(c);
        }

        void AddQuad(int a, int b, int c, int d)
        {
            triangles.Add(a);
            triangles.Add(b);
            triangles.Add(c);
            triangles.Add(a);
            triangles.Add(c);
            triangles.Add(d);
        }

        void AddPentagon(int a, int b, int c, int d, int e)
        {
            triangles.Add(a);
            triangles.Add(b);
            triangles.Add(c);
            triangles.Add(a);
            triangles.Add(c);
            triangles.Add(d);
            triangles.Add(a);
            triangles.Add(d);
            triangles.Add(e);
        }

        void OnDestroy()
        {
            if (mesh != null) DestroyImmediate(mesh);
        }
    }
}
