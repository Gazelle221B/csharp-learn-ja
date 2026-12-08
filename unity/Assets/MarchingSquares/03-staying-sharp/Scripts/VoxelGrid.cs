// Adapted from Jasper Flick, Catlike Coding Marching Squares 3. Code license: MIT-0.
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.StayingSharp
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class VoxelGrid : MonoBehaviour
    {
        public int resolution = 8;
        public float size = 1f;
        public bool showVoxelMarkers = true;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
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
        float sharpFeatureLimit;
        Material filledMarkerMaterial, emptyMarkerMaterial;
        Mesh markerMesh;

        public Mesh Mesh => mesh;
        public Voxel[] Voxels => voxels;
        public float VoxelSize => voxelSize;
        public float SharpFeatureLimit => sharpFeatureLimit;

        public void Initialize(int resolution, float size, float maxFeatureAngle = 135f,
            Material surfaceMaterial = null, Material filledMarkerMaterial = null,
            Material emptyMarkerMaterial = null, Mesh markerMesh = null)
        {
            this.resolution = Mathf.Max(1, resolution);
            this.size = Mathf.Max(0.01f, size);
            this.maxFeatureAngle = Mathf.Clamp(maxFeatureAngle, 0f, 180f);
            sharpFeatureLimit = Mathf.Cos(this.maxFeatureAngle * Mathf.Deg2Rad);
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

            this.filledMarkerMaterial = filledMarkerMaterial;
            this.emptyMarkerMaterial = emptyMarkerMaterial;
            this.markerMesh = markerMesh;

            for (int i = 0, y = 0; y < this.resolution; y++)
            {
                for (int x = 0; x < this.resolution; x++, i++)
                {
                    voxels[i] = new Voxel(x, y, voxelSize);
                }
            }

            if (showVoxelMarkers && this.filledMarkerMaterial != null && this.emptyMarkerMaterial != null && this.markerMesh != null)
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

        public void SetMaxFeatureAngle(float angle)
        {
            maxFeatureAngle = Mathf.Clamp(angle, 0f, 180f);
            sharpFeatureLimit = Mathf.Cos(maxFeatureAngle * Mathf.Deg2Rad);
            if (mesh != null) Triangulate();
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
                vertices.Add(EdgePointX(xMin, xMax));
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
                vertices.Add(EdgePointY(yMin, yMax));
            }
        }

        // Falls back to the edge midpoint if no exact crossing was recorded (float.MinValue).
        static Vector2 EdgePointX(Voxel xMin, Voxel xMax) =>
            xMin.xEdge != float.MinValue
                ? xMin.XEdgePoint
                : new Vector2((xMin.position.x + xMax.position.x) * 0.5f, xMin.position.y);

        static Vector2 EdgePointY(Voxel yMin, Voxel yMax) =>
            yMin.yEdge != float.MinValue
                ? yMin.YEdgePoint
                : new Vector2(yMin.position.x, (yMin.position.y + yMax.position.y) * 0.5f);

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
                case 0: TriangulateCase0(i, a, b, c, d); break;
                case 1: TriangulateCase1(i, a, b, c, d); break;
                case 2: TriangulateCase2(i, a, b, c, d); break;
                case 3: TriangulateCase3(i, a, b, c, d); break;
                case 4: TriangulateCase4(i, a, b, c, d); break;
                case 5: TriangulateCase5(i, a, b, c, d); break;
                case 6: TriangulateCase6(i, a, b, c, d); break;
                case 7: TriangulateCase7(i, a, b, c, d); break;
                case 8: TriangulateCase8(i, a, b, c, d); break;
                case 9: TriangulateCase9(i, a, b, c, d); break;
                case 10: TriangulateCase10(i, a, b, c, d); break;
                case 11: TriangulateCase11(i, a, b, c, d); break;
                case 12: TriangulateCase12(i, a, b, c, d); break;
                case 13: TriangulateCase13(i, a, b, c, d); break;
                case 14: TriangulateCase14(i, a, b, c, d); break;
                case 15: TriangulateCase15(i, a, b, c, d); break;
            }
        }

        // ---- Empty and full cells -------------------------------------------------

        void TriangulateCase0(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
        }

        void TriangulateCase15(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            AddQuadABCD(i);
        }

        // ---- One filled corner: sharp quad or clipped triangle --------------------

        void TriangulateCase1(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = a.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointY(a, c), n2);
                if (ClampToCellMaxMax(ref point, a, d))
                {
                    AddQuadA(i, point);
                    return;
                }
            }
            AddTriangleA(i);
        }

        void TriangulateCase2(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointY(b, d), n2);
                if (ClampToCellMinMax(ref point, a, d))
                {
                    AddQuadB(i, point);
                    return;
                }
            }
            AddTriangleB(i);
        }

        void TriangulateCase4(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = c.xNormal;
            Vector2 n2 = a.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(c, d), n1, EdgePointY(a, c), n2);
                if (ClampToCellMaxMin(ref point, a, d))
                {
                    AddQuadC(i, point);
                    return;
                }
            }
            AddTriangleC(i);
        }

        void TriangulateCase8(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = c.xNormal;
            Vector2 n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(c, d), n1, EdgePointY(b, d), n2);
                if (ClampToCellMinMin(ref point, a, d))
                {
                    AddQuadD(i, point);
                    return;
                }
            }
            AddTriangleD(i);
        }

        // ---- Two filled corners on one side: sharp pentagon or straight quad ------

        void TriangulateCase3(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.yNormal;
            Vector2 n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointY(a, c), n1, EdgePointY(b, d), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddPentagonAB(i, point);
                    return;
                }
            }
            AddQuadAB(i);
        }

        void TriangulateCase5(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = c.xNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointX(c, d), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddPentagonAC(i, point);
                    return;
                }
            }
            AddQuadAC(i);
        }

        void TriangulateCase10(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = c.xNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointX(c, d), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddPentagonBD(i, point);
                    return;
                }
            }
            AddQuadBD(i);
        }

        void TriangulateCase12(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.yNormal;
            Vector2 n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointY(a, c), n1, EdgePointY(b, d), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddPentagonCD(i, point);
                    return;
                }
            }
            AddQuadCD(i);
        }

        // ---- Three filled corners: sharp hexagon or clipped pentagon --------------

        void TriangulateCase7(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = c.xNormal;
            Vector2 n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(c, d), n1, EdgePointY(b, d), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddHexagonABC(i, point);
                    return;
                }
            }
            AddPentagonABC(i);
        }

        void TriangulateCase11(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = c.xNormal;
            Vector2 n2 = a.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(c, d), n1, EdgePointY(a, c), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddHexagonABD(i, point);
                    return;
                }
            }
            AddPentagonABD(i);
        }

        void TriangulateCase13(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointY(b, d), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddHexagonACD(i, point);
                    return;
                }
            }
            AddPentagonACD(i);
        }

        void TriangulateCase14(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = a.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointY(a, c), n2);
                if (IsInsideCell(point, a, d))
                {
                    AddHexagonBCD(i, point);
                    return;
                }
            }
            AddPentagonBCD(i);
        }

        // ---- Diagonal (ambiguous) cases 6 and 9 -----------------------------------

        void TriangulateCase6(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 bottom = EdgePointX(a, b), right = EdgePointY(b, d);
            Vector2 top = EdgePointX(c, d), left = EdgePointY(a, c);

            bool sharp1 = false, sharp2 = false;
            Vector2 point1 = Vector2.zero, point2 = Vector2.zero;
            if (IsSharpFeature(a.xNormal, b.yNormal))
            {
                point1 = ComputeIntersection(bottom, a.xNormal, right, b.yNormal);
                sharp1 = ClampToCellMinMax(ref point1, a, d);
            }
            if (IsSharpFeature(c.xNormal, a.yNormal))
            {
                point2 = ComputeIntersection(top, c.xNormal, left, a.yNormal);
                sharp2 = ClampToCellMaxMin(ref point2, a, d);
            }

            // If the outline around B crosses the outline around C, the two areas merge into one band.
            if ((sharp1 || sharp2) && OutlinesCross(bottom, sharp1, point1, right, top, sharp2, point2, left))
            {
                TriangulateCase6Connected(i, a, b, c, d);
                return;
            }

            if (sharp1) AddQuadB(i, point1); else AddTriangleB(i);
            if (sharp2) AddQuadC(i, point2); else AddTriangleC(i);
        }

        void TriangulateCase6Connected(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = a.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointY(a, c), n2);
                if (IsInsideCell(point, a, d) && IsBelowLine(point, c.position, b.position))
                {
                    AddPentagonBCToA(i, point);
                }
                else
                {
                    AddQuadBCToA(i);
                }
            }
            else
            {
                AddQuadBCToA(i);
            }

            n1 = c.xNormal;
            n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(c, d), n1, EdgePointY(b, d), n2);
                if (IsInsideCell(point, a, d) && IsBelowLine(point, b.position, c.position))
                {
                    AddPentagonBCToD(i, point);
                    return;
                }
            }
            AddQuadBCToD(i);
        }

        void TriangulateCase9(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 bottom = EdgePointX(a, b), right = EdgePointY(b, d);
            Vector2 top = EdgePointX(c, d), left = EdgePointY(a, c);

            bool sharp1 = false, sharp2 = false;
            Vector2 point1 = Vector2.zero, point2 = Vector2.zero;
            if (IsSharpFeature(a.xNormal, a.yNormal))
            {
                point1 = ComputeIntersection(bottom, a.xNormal, left, a.yNormal);
                sharp1 = ClampToCellMaxMax(ref point1, a, d);
            }
            if (IsSharpFeature(c.xNormal, b.yNormal))
            {
                point2 = ComputeIntersection(top, c.xNormal, right, b.yNormal);
                sharp2 = ClampToCellMinMin(ref point2, a, d);
            }

            if ((sharp1 || sharp2) && OutlinesCross(left, sharp1, point1, bottom, right, sharp2, point2, top))
            {
                TriangulateCase9Connected(i, a, b, c, d);
                return;
            }

            if (sharp1) AddQuadA(i, point1); else AddTriangleA(i);
            if (sharp2) AddQuadD(i, point2); else AddTriangleD(i);
        }

        void TriangulateCase9Connected(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            Vector2 n1 = a.xNormal;
            Vector2 n2 = b.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(a, b), n1, EdgePointY(b, d), n2);
                if (IsInsideCell(point, a, d) && IsBelowLine(point, a.position, d.position))
                {
                    AddPentagonADToB(i, point);
                }
                else
                {
                    AddQuadADToB(i);
                }
            }
            else
            {
                AddQuadADToB(i);
            }

            n1 = c.xNormal;
            n2 = a.yNormal;
            if (IsSharpFeature(n1, n2))
            {
                Vector2 point = ComputeIntersection(EdgePointX(c, d), n1, EdgePointY(a, c), n2);
                if (IsInsideCell(point, a, d) && IsBelowLine(point, d.position, a.position))
                {
                    AddPentagonADToC(i, point);
                    return;
                }
            }
            AddQuadADToC(i);
        }

        // ---- Sharp feature math ---------------------------------------------------

        // A corner is sharp when the angle between the two edge normals is large enough
        // (dot(n1, -n2) >= cos(maxFeatureAngle)), but not when the edges are (almost) parallel.
        public bool IsSharpFeature(Vector2 n1, Vector2 n2)
        {
            if (n1.sqrMagnitude < 1e-6f || n2.sqrMagnitude < 1e-6f)
            {
                return false;
            }
            float dot = Vector2.Dot(n1, -n2);
            // Both bounds exclude (anti)parallel normals, so even at 180° a straight edge is never a corner.
            return dot >= sharpFeatureLimit && dot > -0.9999f && dot < 0.9999f;
        }

        // Intersects the tangent line through p1 (perpendicular to n1) with the one through p2.
        public static Vector2 ComputeIntersection(Vector2 p1, Vector2 n1, Vector2 p2, Vector2 n2)
        {
            Vector2 d2 = new Vector2(n2.y, -n2.x);
            float denominator = Vector2.Dot(n1, d2);
            if (Mathf.Abs(denominator) < 1e-6f)
            {
                return (p1 + p2) * 0.5f;
            }
            float u2 = -Vector2.Dot(n1, p2 - p1) / denominator;
            return p2 + d2 * u2;
        }

        // Positive determinant: left of the line start -> end. Negative: right ("below") of it.
        public static bool IsBelowLine(Vector2 p, Vector2 start, Vector2 end)
        {
            float determinant = (end.x - start.x) * (p.y - start.y) - (end.y - start.y) * (p.x - start.x);
            return determinant < 0f;
        }

        public static bool IsInsideCell(Vector2 point, Voxel min, Voxel max)
        {
            return point.x > min.position.x && point.y > min.position.y &&
                   point.x < max.position.x && point.y < max.position.y;
        }

        // Corner A: reject points on the min side, clamp the max side.
        public static bool ClampToCellMaxMax(ref Vector2 point, Voxel min, Voxel max)
        {
            if (point.x <= min.position.x || point.y <= min.position.y) return false;
            if (point.x > max.position.x) point.x = max.position.x;
            if (point.y > max.position.y) point.y = max.position.y;
            return true;
        }

        // Corner B: clamp x on the min side, y on the max side.
        public static bool ClampToCellMinMax(ref Vector2 point, Voxel min, Voxel max)
        {
            if (point.x >= max.position.x || point.y <= min.position.y) return false;
            if (point.x < min.position.x) point.x = min.position.x;
            if (point.y > max.position.y) point.y = max.position.y;
            return true;
        }

        // Corner C: clamp x on the max side, y on the min side.
        public static bool ClampToCellMaxMin(ref Vector2 point, Voxel min, Voxel max)
        {
            if (point.x <= min.position.x || point.y >= max.position.y) return false;
            if (point.x > max.position.x) point.x = max.position.x;
            if (point.y < min.position.y) point.y = min.position.y;
            return true;
        }

        // Corner D: reject points on the max side, clamp the min side.
        public static bool ClampToCellMinMin(ref Vector2 point, Voxel min, Voxel max)
        {
            if (point.x >= max.position.x || point.y >= max.position.y) return false;
            if (point.x < min.position.x) point.x = min.position.x;
            if (point.y < min.position.y) point.y = min.position.y;
            return true;
        }

        static bool SegmentsCross(Vector2 p, Vector2 q, Vector2 r, Vector2 s)
        {
            return IsBelowLine(r, p, q) != IsBelowLine(s, p, q) &&
                   IsBelowLine(p, r, s) != IsBelowLine(q, r, s);
        }

        // Each outline runs from one edge crossing, optionally through a sharp point, to another crossing.
        static bool OutlinesCross(Vector2 start1, bool sharp1, Vector2 point1, Vector2 end1,
            Vector2 start2, bool sharp2, Vector2 point2, Vector2 end2)
        {
            Vector2 mid1 = sharp1 ? point1 : end1;
            Vector2 mid2 = sharp2 ? point2 : end2;
            return SegmentsCross(start1, mid1, start2, mid2) ||
                   SegmentsCross(start1, mid1, mid2, end2) ||
                   SegmentsCross(mid1, end1, start2, mid2) ||
                   SegmentsCross(mid1, end1, mid2, end2);
        }

        // ---- Polygon helpers (all clockwise as seen from -Z) ----------------------
        // A = rowCacheMin[i], B = rowCacheMin[i + 2], C = rowCacheMax[i], D = rowCacheMax[i + 2]
        // bottom edge = rowCacheMin[i + 1], top edge = rowCacheMax[i + 1]
        // left edge = edgeCacheMin, right edge = edgeCacheMax

        int AddVertex(Vector2 point)
        {
            vertices.Add(point);
            return vertices.Count - 1;
        }

        void AddTriangleA(int i) => AddTriangle(rowCacheMin[i], edgeCacheMin, rowCacheMin[i + 1]);
        void AddTriangleB(int i) => AddTriangle(rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMax);
        void AddTriangleC(int i) => AddTriangle(rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMin);
        void AddTriangleD(int i) => AddTriangle(rowCacheMax[i + 2], edgeCacheMax, rowCacheMax[i + 1]);

        void AddQuadA(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], edgeCacheMin);
        void AddQuadB(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMin[i + 1]);
        void AddQuadC(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 1]);
        void AddQuadD(int i, Vector2 extraVertex) =>
            AddQuad(AddVertex(extraVertex), rowCacheMax[i + 1], rowCacheMax[i + 2], edgeCacheMax);

        void AddQuadAB(int i) => AddQuad(rowCacheMin[i], edgeCacheMin, edgeCacheMax, rowCacheMin[i + 2]);
        void AddQuadAC(int i) => AddQuad(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1], rowCacheMin[i + 1]);
        void AddQuadBD(int i) => AddQuad(rowCacheMin[i + 1], rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i + 2]);
        void AddQuadCD(int i) => AddQuad(edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax);
        void AddQuadABCD(int i) => AddQuad(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 2], rowCacheMin[i + 2]);

        void AddPentagonAB(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMin[i], edgeCacheMin);
        void AddPentagonAC(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1]);
        void AddPentagonBD(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i + 1]);
        void AddPentagonCD(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax);

        void AddPentagonABC(int i) =>
            AddPentagon(rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMax, rowCacheMin[i + 2]);
        void AddPentagonABD(int i) =>
            AddPentagon(rowCacheMin[i + 2], rowCacheMin[i], edgeCacheMin, rowCacheMax[i + 1], rowCacheMax[i + 2]);
        void AddPentagonACD(int i) =>
            AddPentagon(rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax, rowCacheMin[i + 1], rowCacheMin[i]);
        void AddPentagonBCD(int i) =>
            AddPentagon(rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMin, rowCacheMax[i]);

        void AddHexagonABC(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 1]);
        void AddHexagonABD(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), rowCacheMax[i + 1], rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i], edgeCacheMin);
        void AddHexagonACD(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], rowCacheMax[i], rowCacheMax[i + 2], edgeCacheMax);
        void AddHexagonBCD(int i, Vector2 extraVertex) =>
            AddHexagon(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMax[i + 2], rowCacheMin[i + 2], rowCacheMin[i + 1]);

        void AddQuadBCToA(int i) => AddQuad(rowCacheMin[i + 2], rowCacheMin[i + 1], edgeCacheMin, rowCacheMax[i]);
        void AddPentagonBCToA(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMin, rowCacheMax[i], rowCacheMin[i + 2], rowCacheMin[i + 1]);
        void AddQuadBCToD(int i) => AddQuad(rowCacheMax[i], rowCacheMax[i + 1], edgeCacheMax, rowCacheMin[i + 2]);
        void AddPentagonBCToD(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), edgeCacheMax, rowCacheMin[i + 2], rowCacheMax[i], rowCacheMax[i + 1]);

        void AddQuadADToB(int i) => AddQuad(rowCacheMin[i], rowCacheMax[i + 2], edgeCacheMax, rowCacheMin[i + 1]);
        void AddPentagonADToB(int i, Vector2 extraVertex) =>
            AddPentagon(AddVertex(extraVertex), rowCacheMin[i + 1], rowCacheMin[i], rowCacheMax[i + 2], edgeCacheMax);
        void AddQuadADToC(int i) => AddQuad(rowCacheMin[i], edgeCacheMin, rowCacheMax[i + 1], rowCacheMax[i + 2]);
        void AddPentagonADToC(int i, Vector2 extraVertex) =>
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
