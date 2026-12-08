// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    // Owns the voxels and walks the cells. Every fill state 1..N gets its own VoxelRenderer, a child surface
    // plus a child wall with that state's materials. State 0 (empty) has no renderer.
    public sealed class VoxelGrid : MonoBehaviour
    {
        public int resolution = 8;
        public float size = 1f;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
        [Range(0f, 90f)] public float maxParallelAngle = 5f;
        public float wallDepth = 0.25f;
        public VoxelGrid xNeighbor, yNeighbor, xyNeighbor;

        Voxel[] voxels;
        VoxelRenderer[] renderers;
        VoxelCell cell;
        Voxel dummyX, dummyY, dummyT;
        float voxelSize, gridSize;

        public Voxel[] Voxels => voxels;
        public float VoxelSize => voxelSize;
        public float SharpFeatureLimit => cell.sharpFeatureLimit;
        public float ParallelLimit => cell.parallelLimit;
        // Number of fill states. renderers[0] stays unused because state 0 means empty.
        public int FillTypeCount => renderers.Length - 1;
        public VoxelRenderer Renderer(int fillType) => renderers[fillType];
        public VoxelGridSurface Surface(int fillType) => renderers[fillType].surface;
        public VoxelGridWall Wall(int fillType) => renderers[fillType].wall;
        public Mesh SurfaceMesh(int fillType) => renderers[fillType].surface.Mesh;
        public Mesh WallMesh(int fillType) => renderers[fillType].wall.Mesh;

        public void Initialize(int resolution, float size, float maxFeatureAngle = 135f, float maxParallelAngle = 5f,
            float wallDepth = 0.25f, VoxelMaterials[] materials = null, int fillTypes = 3)
        {
            this.resolution = Mathf.Max(1, resolution);
            this.size = Mathf.Max(0.01f, size);
            this.wallDepth = Mathf.Max(0.01f, wallDepth);
            gridSize = this.size;
            voxelSize = gridSize / this.resolution;
            voxels = new Voxel[this.resolution * this.resolution];
            dummyX = new Voxel();
            dummyY = new Voxel();
            dummyT = new Voxel();
            cell = new VoxelCell();
            SetLimits(maxFeatureAngle, maxParallelAngle);

            for (int i = 0, y = 0; y < this.resolution; y++)
            {
                for (int x = 0; x < this.resolution; x++, i++)
                {
                    voxels[i] = new Voxel(x, y, voxelSize);
                }
            }

            int count = materials != null && materials.Length > 0 ? materials.Length : Mathf.Max(1, fillTypes);
            renderers = new VoxelRenderer[count + 1];
            for (int m = 1; m <= count; m++)
            {
                VoxelMaterials pair = materials != null && materials.Length > 0 ? materials[m - 1] : default;
                renderers[m] = CreateRenderer(m, pair);
            }

            Refresh();
        }

        VoxelRenderer CreateRenderer(int fillType, VoxelMaterials pair)
        {
            var surfaceObject = new GameObject($"Surface {fillType}", typeof(MeshFilter), typeof(MeshRenderer));
            surfaceObject.transform.SetParent(transform, false);
            var surface = surfaceObject.AddComponent<VoxelGridSurface>();
            surface.Initialize(resolution, pair.surfaceMaterial);

            var wallObject = new GameObject($"Wall {fillType}", typeof(MeshFilter), typeof(MeshRenderer));
            wallObject.transform.SetParent(transform, false);
            var wall = wallObject.AddComponent<VoxelGridWall>();
            wall.Initialize(resolution, wallDepth, pair.wallMaterial);
            return new VoxelRenderer(surface, wall);
        }

        void SetLimits(float featureAngle, float parallelAngle)
        {
            maxFeatureAngle = Mathf.Clamp(featureAngle, 0f, 180f);
            maxParallelAngle = Mathf.Clamp(parallelAngle, 0f, 90f);
            cell.sharpFeatureLimit = Mathf.Cos(maxFeatureAngle * Mathf.Deg2Rad);
            // cos(90°) in float is -4.37e-8, not 0; clamp so 90° never lets opposite normals count as parallel.
            cell.parallelLimit = Mathf.Max(0f, Mathf.Cos(maxParallelAngle * Mathf.Deg2Rad));
        }

        public void SetMaxFeatureAngle(float angle)
        {
            SetLimits(angle, maxParallelAngle);
            if (renderers != null) Refresh();
        }

        public void SetMaxParallelAngle(float angle)
        {
            SetLimits(maxFeatureAngle, angle);
            if (renderers != null) Refresh();
        }

        public void SetWallDepth(float depth)
        {
            wallDepth = Mathf.Max(0.01f, depth);
            if (renderers == null) return;
            for (int m = 1; m < renderers.Length; m++) renderers[m].wall.bottom = wallDepth;
            Refresh();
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
            Triangulate();
        }

        public void Triangulate()
        {
            for (int m = 1; m < renderers.Length; m++) renderers[m].Clear();

            FillFirstRowCache();
            TriangulateCellRows();
            if (yNeighbor != null)
            {
                TriangulateGapRow();
            }

            for (int m = 1; m < renderers.Length; m++) renderers[m].Apply();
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

        // ---- Caching: each corner and crossing goes only to the renderers of the states that touch it ----

        void CacheFirstCorner(Voxel voxel)
        {
            if (voxel.Filled)
            {
                renderers[voxel.state].CacheFirstCorner(voxel);
            }
        }

        void CacheNextEdgeAndCorner(int i, Voxel xMin, Voxel xMax)
        {
            if (xMin.state != xMax.state)
            {
                Vector2 point = VoxelCell.EdgePointX(xMin, xMax);
                if (xMin.Filled)
                {
                    if (xMax.Filled)
                    {
                        // Two colors meet: both surfaces share the crossing, neither gets a wall.
                        renderers[xMin.state].CacheXEdge(i, point);
                        renderers[xMax.state].CacheXEdge(i, point);
                    }
                    else
                    {
                        renderers[xMin.state].CacheXEdgeWithWall(i, point, xMin.xNormal);
                    }
                }
                else
                {
                    renderers[xMax.state].CacheXEdgeWithWall(i, point, xMin.xNormal);
                }
            }
            if (xMax.Filled)
            {
                renderers[xMax.state].CacheNextCorner(i, xMax);
            }
        }

        void CacheNextMiddleEdge(Voxel yMin, Voxel yMax)
        {
            for (int m = 1; m < renderers.Length; m++)
            {
                renderers[m].PrepareCacheForNextCell();
            }
            if (yMin.state != yMax.state)
            {
                Vector2 point = VoxelCell.EdgePointY(yMin, yMax);
                if (yMin.Filled)
                {
                    if (yMax.Filled)
                    {
                        renderers[yMin.state].CacheYEdge(point);
                        renderers[yMax.state].CacheYEdge(point);
                    }
                    else
                    {
                        renderers[yMin.state].CacheYEdgeWithWall(point, yMin.yNormal);
                    }
                }
                else
                {
                    renderers[yMax.state].CacheYEdgeWithWall(point, yMin.yNormal);
                }
            }
        }

        void SwapRowCaches()
        {
            for (int m = 1; m < renderers.Length; m++)
            {
                renderers[m].PrepareCacheForNextRow();
            }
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

        // ---- Triangulation: 4 corners with any states reduce to 15 equivalence patterns ------------------
        // The digits name the corners A, B, C, D in order of first appearance: 0012 means A and B share a
        // state, C has a second one and D a third. Which concrete states they are does not matter here.

        void TriangulateCell(int i, Voxel a, Voxel b, Voxel c, Voxel d)
        {
            cell.i = i;
            cell.a = a;
            cell.b = b;
            cell.c = c;
            cell.d = d;

            if (a.state == b.state)
            {
                if (a.state == c.state)
                {
                    if (a.state == d.state) Triangulate0000();
                    else Triangulate0001();
                }
                else
                {
                    if (a.state == d.state) Triangulate0010();
                    else if (c.state == d.state) Triangulate0011();
                    else Triangulate0012();
                }
            }
            else
            {
                if (a.state == c.state)
                {
                    if (a.state == d.state) Triangulate0100();
                    else if (b.state == d.state) Triangulate0101();
                    else Triangulate0102();
                }
                else if (b.state == c.state)
                {
                    if (a.state == d.state) Triangulate0110();
                    else if (b.state == d.state) Triangulate0111();
                    else Triangulate0112();
                }
                else
                {
                    if (a.state == d.state) Triangulate0120();
                    else if (b.state == d.state) Triangulate0121();
                    else if (c.state == d.state) Triangulate0122();
                    else Triangulate0123();
                }
            }
        }

        // Exposed for tests and for the lesson's diagrams.
        public static string PatternOf(int a, int b, int c, int d)
        {
            int[] states = { a, b, c, d };
            var labels = new int[4];
            int next = 0;
            for (int k = 0; k < 4; k++)
            {
                int found = -1;
                for (int j = 0; j < k; j++)
                {
                    if (states[j] == states[k]) { found = labels[j]; break; }
                }
                labels[k] = found >= 0 ? found : next++;
            }
            return $"{labels[0]}{labels[1]}{labels[2]}{labels[3]}";
        }

        void Triangulate0000()
        {
            FillABCD();
        }

        // Two states, one corner differs.
        void Triangulate0001()
        {
            FeaturePoint f = cell.FeatureNE;
            FillABC(f);
            FillD(f);
        }

        void Triangulate0010()
        {
            FeaturePoint f = cell.FeatureNW;
            FillABD(f);
            FillC(f);
        }

        void Triangulate0100()
        {
            FeaturePoint f = cell.FeatureSE;
            FillACD(f);
            FillB(f);
        }

        void Triangulate0111()
        {
            FeaturePoint f = cell.FeatureSW;
            FillA(f);
            FillBCD(f);
        }

        // Two states, split straight through the cell.
        void Triangulate0011()
        {
            FeaturePoint f = cell.FeatureEW;
            FillAB(f);
            FillCD(f);
        }

        void Triangulate0101()
        {
            FeaturePoint f = cell.FeatureNS;
            FillAC(f);
            FillBD(f);
        }

        // Three states: three crossings meet in one junction point.
        void Triangulate0012()
        {
            FeaturePoint f = cell.FeatureNEW;
            FillAB(f);
            FillC(f);
            FillD(f);
        }

        void Triangulate0102()
        {
            FeaturePoint f = cell.FeatureNSE;
            FillAC(f);
            FillB(f);
            FillD(f);
        }

        void Triangulate0121()
        {
            FeaturePoint f = cell.FeatureNSW;
            FillA(f);
            FillBD(f);
            FillC(f);
        }

        void Triangulate0122()
        {
            FeaturePoint f = cell.FeatureSEW;
            FillA(f);
            FillB(f);
            FillCD(f);
        }

        // Diagonal patterns: the opposite corners may be joined by a band, or all four meet in the middle.
        // 0110 has two states, so its corner normals already agree. In 0112, 0120 and 0123 a corner can sit
        // between two different states, so those use the checked features.
        void Triangulate0110()
        {
            FeaturePoint fA = cell.FeatureSW, fB = cell.FeatureSE, fC = cell.FeatureNW, fD = cell.FeatureNE;
            if (cell.HasConnectionAD(fA, fD))
            {
                fB.exists &= cell.IsInsideABD(fB.position);
                fC.exists &= cell.IsInsideACD(fC.position);
                FillADToB(fB);
                FillADToC(fC);
                FillB(fB);
                FillC(fC);
            }
            else if (cell.HasConnectionBC(fB, fC))
            {
                fA.exists &= cell.IsInsideABC(fA.position);
                fD.exists &= cell.IsInsideBCD(fD.position);
                FillA(fA);
                FillD(fD);
                FillBCToA(fA);
                FillBCToD(fD);
            }
            else if (cell.a.Filled && cell.b.Filled)
            {
                FillJoinedCorners(fA, fB, fC, fD);
            }
            else
            {
                FillA(fA);
                FillB(fB);
                FillC(fC);
                FillD(fD);
            }
        }

        void Triangulate0112()
        {
            FeaturePoint fA = cell.CheckedFeatureSW, fB = cell.CheckedFeatureSE,
                fC = cell.CheckedFeatureNW, fD = cell.CheckedFeatureNE;
            if (cell.HasConnectionBC(fB, fC))
            {
                fA.exists &= cell.IsInsideABC(fA.position);
                fD.exists &= cell.IsInsideBCD(fD.position);
                FillA(fA);
                FillD(fD);
                FillBCToA(fA);
                FillBCToD(fD);
            }
            else if (cell.b.Filled || cell.HasConnectionAD(fA, fD))
            {
                FillJoinedCorners(fA, fB, fC, fD);
            }
            else
            {
                FillA(fA);
                FillD(fD);
            }
        }

        void Triangulate0120()
        {
            FeaturePoint fA = cell.CheckedFeatureSW, fB = cell.CheckedFeatureSE,
                fC = cell.CheckedFeatureNW, fD = cell.CheckedFeatureNE;
            if (cell.HasConnectionAD(fA, fD))
            {
                fB.exists &= cell.IsInsideABD(fB.position);
                fC.exists &= cell.IsInsideACD(fC.position);
                FillADToB(fB);
                FillADToC(fC);
                FillB(fB);
                FillC(fC);
            }
            else if (cell.a.Filled || cell.HasConnectionBC(fB, fC))
            {
                FillJoinedCorners(fA, fB, fC, fD);
            }
            else
            {
                FillB(fB);
                FillC(fC);
            }
        }

        // Four states: every corner is a different color.
        void Triangulate0123()
        {
            FillJoinedCorners(cell.CheckedFeatureSW, cell.CheckedFeatureSE, cell.CheckedFeatureNW, cell.CheckedFeatureNE);
        }

        // All four corners meet in one shared point: the average of their features, or the crossings' center.
        void FillJoinedCorners(FeaturePoint fA, FeaturePoint fB, FeaturePoint fC, FeaturePoint fD)
        {
            FeaturePoint point = FeaturePoint.Average(fA, fB, fC, fD);
            if (!point.exists)
            {
                point.position = cell.AverageNESW;
                point.exists = true;
            }
            FillA(point);
            FillB(point);
            FillC(point);
            FillD(point);
        }

        // ---- Each polygon goes to the renderer of the state of its first corner (if it is not empty) -----

        void FillA(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillA(cell, f); }
        void FillB(FeaturePoint f) { if (cell.b.Filled) renderers[cell.b.state].FillB(cell, f); }
        void FillC(FeaturePoint f) { if (cell.c.Filled) renderers[cell.c.state].FillC(cell, f); }
        void FillD(FeaturePoint f) { if (cell.d.Filled) renderers[cell.d.state].FillD(cell, f); }
        void FillABC(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillABC(cell, f); }
        void FillABD(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillABD(cell, f); }
        void FillACD(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillACD(cell, f); }
        void FillBCD(FeaturePoint f) { if (cell.b.Filled) renderers[cell.b.state].FillBCD(cell, f); }
        void FillAB(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillAB(cell, f); }
        void FillAC(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillAC(cell, f); }
        void FillBD(FeaturePoint f) { if (cell.b.Filled) renderers[cell.b.state].FillBD(cell, f); }
        void FillCD(FeaturePoint f) { if (cell.c.Filled) renderers[cell.c.state].FillCD(cell, f); }
        void FillADToB(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillADToB(cell, f); }
        void FillADToC(FeaturePoint f) { if (cell.a.Filled) renderers[cell.a.state].FillADToC(cell, f); }
        void FillBCToA(FeaturePoint f) { if (cell.b.Filled) renderers[cell.b.state].FillBCToA(cell, f); }
        void FillBCToD(FeaturePoint f) { if (cell.b.Filled) renderers[cell.b.state].FillBCToD(cell, f); }
        void FillABCD() { if (cell.a.Filled) renderers[cell.a.state].FillABCD(cell); }
    }
}
