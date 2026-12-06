using UnityEngine;
using UnityEngine.Rendering;
namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexGridChunk : MonoBehaviour
    {
        public HexCell[] Cells { get; private set; }
        public HexGrid Grid { get; private set; }
        public HexMesh Terrain { get; private set; }
        public HexMesh Rivers { get; private set; }
        public HexMesh Roads { get; private set; }
        public HexFeatureManager Features { get; private set; }
        HexMesh roads => Roads;
        HexMesh terrain => Terrain;
        static readonly Color color1 = new Color(1, 0, 0);
        static readonly Color color2 = new Color(0, 1, 0);
        static readonly Color color3 = new Color(0, 0, 1);
        HexMesh rivers => Rivers;
        public Mesh Mesh => Terrain.Mesh;
        public int RebuildCount { get; private set; }
        public void Initialize(HexGrid grid, Material material)
        {
            Grid = grid;
            Cells = new HexCell[HexMetrics.ChunkSizeX * HexMetrics.ChunkSizeZ];
            Terrain = CreateMesh("Terrain", material, true);
            Terrain.useCellData = true;
            Rivers = CreateMesh("Rivers", grid.RiverMaterial, false);
            InitializeWater();
            Roads = CreateMesh("Roads", grid.RoadMaterial, false);
            var features = new GameObject("Features");
            features.transform.SetParent(transform, false);
            Features = features.AddComponent<HexFeatureManager>();
            Features.Grid = grid;
            Features.Initialize(grid.FeatureCatalog, grid.GetFeatureMaterial(grid.WallMaterial));
        }
        HexMesh CreateMesh(string name, Material material, bool terrain)
        {
            var child = new GameObject(name);
            child.transform.SetParent(transform, false);
            HexMesh mesh = child.AddComponent<HexMesh>();
            mesh.Configure(terrain, true, !terrain);
            mesh.AutoCellWeights = !terrain;
            MeshRenderer renderer = child.GetComponent<MeshRenderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            renderer.receiveShadows = false;
            return mesh;
        }
        public void AddCell(int index, HexCell cell)
        {
            Cells[index] = cell;
            cell.Chunk = this;
            cell.transform.SetParent(transform, false);
        }
        public void Refresh() => enabled = true;
        public void Flush()
        {
            if (!enabled || Cells == null) return;
            HexMetrics.NoiseSource = Grid.NoiseTexture;
            HexMetrics.WrapSize = Grid.Wrapping ? Grid.Width : 0;
            HexMetrics.UseHashGrid(Grid.HashGrid);
            Features.Clear();
            Terrain.Clear();
            Rivers.Clear();
            Roads.Clear();
            Water.Clear();
            WaterShore.Clear();
            Estuaries.Clear();
            foreach (HexCell cell in Cells) Triangulate(cell);
            Terrain.Apply();
            Rivers.Apply();
            Roads.Apply();
            Water.Apply();
            WaterShore.Apply();
            Estuaries.Apply();
            Features.Apply();
            RebuildCount++;
            enabled = false;
        }
        void LateUpdate() => Flush();
        void Triangulate (HexCell cell) {
            for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++) {
                Triangulate(d, cell);
            }
            if (!cell.IsUnderwater && !cell.HasRiver && !cell.HasRoads)
                Features.AddFeature(cell, cell.Position);
            if (!cell.IsUnderwater && cell.IsSpecial) Features.AddSpecialFeature(cell, cell.Position);
        }

        void Triangulate (HexDirection direction, HexCell cell) {
            terrain.CellIndices = Vector3.one * cell.Index;
            foreach (HexMesh mesh in new[] { Rivers, Roads, Water, WaterShore, Estuaries }) mesh.CellIndices = terrain.CellIndices;
            Vector3 center = cell.Position;
            if (cell.IsUnderwater) TriangulateWater(direction, cell, center);
            EdgeVertices e = new EdgeVertices(
                center + HexMetrics.GetFirstSolidCorner(direction),
                center + HexMetrics.GetSecondSolidCorner(direction)
            );

            if (cell.HasRiver) {
                if (cell.HasRiverThroughEdge(direction)) {
                    e.V3.y = cell.StreamBedY;
                    if (cell.HasRiverBeginOrEnd) {
                        TriangulateWithRiverBeginOrEnd(direction, cell, center, e);
                    }
                    else {
                        TriangulateWithRiver(direction, cell, center, e);
                    }
                }
                else {
                    TriangulateAdjacentToRiver(direction, cell, center, e);
                }
            }
            else {
                TriangulateWithoutRiver(direction, cell, center, e);
                if (!cell.IsUnderwater && !cell.HasRoadThroughEdge(direction))
                    Features.AddFeature(cell, (center + e.V1 + e.V5) * (1f / 3f));
            }

            if (direction <= HexDirection.SE) {
                TriangulateConnection(direction, cell, e);
            }
        }

        void TriangulateWithoutRiver(HexDirection direction, HexCell cell, Vector3 center, EdgeVertices e)
        {
            TriangulateEdgeFan(center, e, color1);
            if (!cell.HasRoads) return;
            Vector2 interpolators = GetRoadInterpolators(direction, cell);
            TriangulateRoad(center, Vector3.Lerp(center, e.V1, interpolators.x),
                Vector3.Lerp(center, e.V5, interpolators.y), e, cell.HasRoadThroughEdge(direction));
        }
        public static Vector2 GetRoadInterpolators(HexDirection direction, HexCell cell)
        {
            if (cell.HasRoadThroughEdge(direction)) return new Vector2(0.5f, 0.5f);
            return new Vector2(cell.HasRoadThroughEdge(direction.Previous()) ? 0.5f : 0.25f,
                cell.HasRoadThroughEdge(direction.Next()) ? 0.5f : 0.25f);
        }
        void TriangulateRoad(Vector3 center, Vector3 mL, Vector3 mR, EdgeVertices e, bool hasRoadThroughCellEdge)
        {
            if (hasRoadThroughCellEdge)
            {
                Vector3 mC = Vector3.Lerp(mL, mR, 0.5f);
                TriangulateRoadSegment(mL, mC, mR, e.V2, e.V3, e.V4);
                roads.AddTriangle(center, mL, mC);
                roads.AddTriangle(center, mC, mR);
                roads.AddTriangleUV(new Vector2(1f, 0f), Vector2.zero, new Vector2(1f, 0f));
                roads.AddTriangleUV(new Vector2(1f, 0f), new Vector2(1f, 0f), Vector2.zero);
            }
            else TriangulateRoadEdge(center, mL, mR);
        }
        void TriangulateRoadEdge(Vector3 center, Vector3 mL, Vector3 mR)
        {
            roads.AddTriangle(center, mL, mR);
            roads.AddTriangleUV(new Vector2(1f, 0f), Vector2.zero, Vector2.zero);
        }
        void TriangulateRoadSegment(Vector3 v1, Vector3 v2, Vector3 v3, Vector3 v4, Vector3 v5, Vector3 v6, Color? nearWeights = null, Color? farWeights = null)
        {
            roads.AddQuad(v1, v2, v4, v5);
            roads.AddQuadCellData(roads.CellIndices, nearWeights ?? color1, farWeights ?? color1);
            roads.AddQuad(v2, v3, v5, v6);
            roads.AddQuadCellData(roads.CellIndices, nearWeights ?? color1, farWeights ?? color1);
            roads.AddQuadUV(0f, 1f, 0f, 0f);
            roads.AddQuadUV(1f, 0f, 0f, 0f);
        }
        void TriangulateRoadAdjacentToRiver(HexDirection direction, HexCell cell, Vector3 center, EdgeVertices e)
        {
            bool hasRoadThroughEdge = cell.HasRoadThroughEdge(direction);
            bool previousHasRiver = cell.HasRiverThroughEdge(direction.Previous());
            bool nextHasRiver = cell.HasRiverThroughEdge(direction.Next());
            Vector2 interpolators = GetRoadInterpolators(direction, cell);
            Vector3 roadCenter = center;
            if (cell.HasRiverBeginOrEnd)
            {
                roadCenter += HexMetrics.GetSolidEdgeMiddle(cell.RiverBeginOrEndDirection.Opposite()) * (1f / 3f);
            }
            else if (cell.IncomingRiver == cell.OutgoingRiver.Opposite())
            {
                Vector3 corner;
                if (previousHasRiver)
                {
                    if (!hasRoadThroughEdge && !cell.HasRoadThroughEdge(direction.Next())) return;
                    corner = HexMetrics.GetSecondSolidCorner(direction);
                }
                else
                {
                    if (!hasRoadThroughEdge && !cell.HasRoadThroughEdge(direction.Previous())) return;
                    corner = HexMetrics.GetFirstSolidCorner(direction);
                }
                roadCenter += corner * 0.5f;
                if (cell.IncomingRiver == direction.Next() &&
                    (cell.HasRoadThroughEdge(direction.Next2()) || cell.HasRoadThroughEdge(direction.Opposite())))
                    Features.AddBridge(roadCenter, center - corner * 0.5f);
                center += corner * 0.25f;
            }
            else if (cell.IncomingRiver == cell.OutgoingRiver.Previous())
                roadCenter -= HexMetrics.GetSecondCorner(cell.IncomingRiver) * 0.2f;
            else if (cell.IncomingRiver == cell.OutgoingRiver.Next())
                roadCenter -= HexMetrics.GetFirstCorner(cell.IncomingRiver) * 0.2f;
            else if (previousHasRiver && nextHasRiver)
            {
                if (!hasRoadThroughEdge) return;
                Vector3 offset = HexMetrics.GetSolidEdgeMiddle(direction) * HexMetrics.InnerToOuter;
                roadCenter += offset * 0.7f;
                center += offset * 0.5f;
            }
            else
            {
                HexDirection middle = previousHasRiver ? direction.Next() : nextHasRiver ? direction.Previous() : direction;
                if (!cell.HasRoadThroughEdge(middle) && !cell.HasRoadThroughEdge(middle.Previous()) &&
                    !cell.HasRoadThroughEdge(middle.Next())) return;
                Vector3 offset = HexMetrics.GetSolidEdgeMiddle(middle);
                roadCenter += offset * 0.25f;
                if (direction == middle && cell.HasRoadThroughEdge(direction.Opposite()))
                    Features.AddBridge(roadCenter, center - offset * (HexMetrics.InnerToOuter * 0.7f));
            }
            Vector3 mL = Vector3.Lerp(roadCenter, e.V1, interpolators.x);
            Vector3 mR = Vector3.Lerp(roadCenter, e.V5, interpolators.y);
            TriangulateRoad(roadCenter, mL, mR, e, hasRoadThroughEdge);
            if (previousHasRiver) TriangulateRoadEdge(roadCenter, center, mL);
            if (nextHasRiver) TriangulateRoadEdge(roadCenter, mR, center);
        }
        void TriangulateAdjacentToRiver (
            HexDirection direction, HexCell cell, Vector3 center, EdgeVertices e
        ) {
            if (cell.HasRoads) TriangulateRoadAdjacentToRiver(direction, cell, center, e);
            if (cell.HasRiverThroughEdge(direction.Next())) {
                if (cell.HasRiverThroughEdge(direction.Previous())) {
                    center += HexMetrics.GetSolidEdgeMiddle(direction) *
                        (HexMetrics.InnerToOuter * 0.5f);
                }
                else if (
                    cell.HasRiverThroughEdge(direction.Previous2())
                ) {
                    center += HexMetrics.GetFirstSolidCorner(direction) * 0.25f;
                }
            }
            else if (
                cell.HasRiverThroughEdge(direction.Previous()) &&
                cell.HasRiverThroughEdge(direction.Next2())
            ) {
                center += HexMetrics.GetSecondSolidCorner(direction) * 0.25f;
            }

            EdgeVertices m = new EdgeVertices(
                Vector3.Lerp(center, e.V1, 0.5f),
                Vector3.Lerp(center, e.V5, 0.5f)
            );

            TriangulateEdgeStrip(m, color1, e, color1);
            TriangulateEdgeFan(center, m, color1);
            if (!cell.IsUnderwater && !cell.HasRoadThroughEdge(direction))
                Features.AddFeature(cell, (center + e.V1 + e.V5) * (1f / 3f));
        }

        void TriangulateWithRiverBeginOrEnd (
            HexDirection direction, HexCell cell, Vector3 center, EdgeVertices e
        ) {
            EdgeVertices m = new EdgeVertices(
                Vector3.Lerp(center, e.V1, 0.5f),
                Vector3.Lerp(center, e.V5, 0.5f)
            );
            m.V3.y = e.V3.y;

            TriangulateEdgeStrip(m, color1, e, color1);
            TriangulateEdgeFan(center, m, color1);

            if (cell.IsUnderwater) return;
            bool reversed = cell.HasIncomingRiver;
            TriangulateRiverQuad(
                m.V2, m.V4, e.V2, e.V4, cell.RiverSurfaceY, 0.6f, reversed
            );
            center.y = m.V2.y = m.V4.y = cell.RiverSurfaceY;
            rivers.AddTriangle(center, m.V2, m.V4);
            if (reversed) {
                rivers.AddTriangleUV(
                    new Vector2(0.5f, 0.4f),
                    new Vector2(1f, 0.2f), new Vector2(0f, 0.2f)
                );
            }
            else {
                rivers.AddTriangleUV(
                    new Vector2(0.5f, 0.4f),
                    new Vector2(0f, 0.6f), new Vector2(1f, 0.6f)
                );
            }
        }

        void TriangulateWithRiver (
            HexDirection direction, HexCell cell, Vector3 center, EdgeVertices e
        ) {
            Vector3 centerL, centerR;
            if (cell.HasRiverThroughEdge(direction.Opposite())) {
                centerL = center +
                    HexMetrics.GetFirstSolidCorner(direction.Previous()) * 0.25f;
                centerR = center +
                    HexMetrics.GetSecondSolidCorner(direction.Next()) * 0.25f;
            }
            else if (cell.HasRiverThroughEdge(direction.Next())) {
                centerL = center;
                centerR = Vector3.Lerp(center, e.V5, 2f / 3f);
            }
            else if (cell.HasRiverThroughEdge(direction.Previous())) {
                centerL = Vector3.Lerp(center, e.V1, 2f / 3f);
                centerR = center;
            }
            else if (cell.HasRiverThroughEdge(direction.Next2())) {
                centerL = center;
                centerR = center +
                    HexMetrics.GetSolidEdgeMiddle(direction.Next()) *
                    (0.5f * HexMetrics.InnerToOuter);
            }
            else {
                centerL = center +
                    HexMetrics.GetSolidEdgeMiddle(direction.Previous()) *
                    (0.5f * HexMetrics.InnerToOuter);
                centerR = center;
            }
            center = Vector3.Lerp(centerL, centerR, 0.5f);

            EdgeVertices m = new EdgeVertices(
                Vector3.Lerp(centerL, e.V1, 0.5f),
                Vector3.Lerp(centerR, e.V5, 0.5f),
                1f / 6f
            );
            m.V3.y = center.y = e.V3.y;

            TriangulateEdgeStrip(m, color1, e, color1);

            terrain.AddTriangle(centerL, m.V1, m.V2);
            terrain.AddTriangleColor(color1);
            terrain.AddQuad(centerL, center, m.V2, m.V3);
            terrain.AddQuadColor(color1);
            terrain.AddQuad(center, centerR, m.V3, m.V4);
            terrain.AddQuadColor(color1);
            terrain.AddTriangle(centerR, m.V4, m.V5);
            terrain.AddTriangleColor(color1);

            if (cell.IsUnderwater) return;
            bool reversed = cell.IncomingRiver == direction;
            TriangulateRiverQuad(
                centerL, centerR, m.V2, m.V4, cell.RiverSurfaceY, 0.4f, reversed
            );
            TriangulateRiverQuad(
                m.V2, m.V4, e.V2, e.V4, cell.RiverSurfaceY, 0.6f, reversed
            );
        }

        void TriangulateConnection (
            HexDirection direction, HexCell cell, EdgeVertices e1
        ) {
            HexCell neighbor = cell.GetNeighbor(direction);
            if (neighbor == null) {
                return;
            }

            Vector3 bridge = HexMetrics.GetBridge(direction);
            bridge.y = neighbor.Position.y - cell.Position.y;
            EdgeVertices e2 = new EdgeVertices(
                e1.V1 + bridge,
                e1.V5 + bridge
            );

            bool hasRiver = cell.HasRiverThroughEdge(direction);
            Rivers.CellIndices = new Vector3(cell.Index, neighbor.Index, cell.Index);
            bool hasRoad = cell.HasRoadThroughEdge(direction);
            if (hasRiver) {
                e2.V3.y = neighbor.StreamBedY;
                if (!cell.IsUnderwater && !neighbor.IsUnderwater)
                    TriangulateRiverQuad(e1.V2, e1.V4, e2.V2, e2.V4,
                        cell.RiverSurfaceY, neighbor.RiverSurfaceY, 0.8f,
                        cell.HasIncomingRiver && cell.IncomingRiver == direction);
                else if (!cell.IsUnderwater && cell.Elevation > neighbor.WaterLevel)
                    TriangulateWaterfallInWater(e1.V2, e1.V4, e2.V2, e2.V4,
                        cell.RiverSurfaceY, neighbor.RiverSurfaceY, neighbor.WaterSurfaceY);
                else if (cell.IsUnderwater && !neighbor.IsUnderwater && neighbor.Elevation > cell.WaterLevel)
                    TriangulateWaterfallInWater(e2.V4, e2.V2, e1.V4, e1.V2,
                        neighbor.RiverSurfaceY, cell.RiverSurfaceY, cell.WaterSurfaceY);
            }

            terrain.CellIndices = new Vector3(cell.Index, neighbor.Index, cell.Index);
            Roads.CellIndices = terrain.CellIndices;
            if (cell.GetEdgeType(direction) == HexEdgeType.Slope) {
                TriangulateEdgeTerraces(e1, cell, e2, neighbor, hasRoad);
            }
            else {
                TriangulateEdgeStrip(e1, color1, e2, color2, hasRoad);
            }

            Features.AddWall(e1, cell, e2, neighbor, hasRiver, hasRoad);
            HexCell nextNeighbor = cell.GetNeighbor(direction.Next());
            if (direction <= HexDirection.E && nextNeighbor != null) {
                Vector3 v5 = e1.V5 + HexMetrics.GetBridge(direction.Next());
                v5.y = nextNeighbor.Position.y;

                if (cell.Elevation <= neighbor.Elevation) {
                    if (cell.Elevation <= nextNeighbor.Elevation) {
                        TriangulateCorner(
                            e1.V5, cell, e2.V5, neighbor, v5, nextNeighbor
                        );
                    }
                    else {
                        TriangulateCorner(
                            v5, nextNeighbor, e1.V5, cell, e2.V5, neighbor
                        );
                    }
                }
                else if (neighbor.Elevation <= nextNeighbor.Elevation) {
                    TriangulateCorner(
                        e2.V5, neighbor, v5, nextNeighbor, e1.V5, cell
                    );
                }
                else {
                    TriangulateCorner(
                        v5, nextNeighbor, e1.V5, cell, e2.V5, neighbor
                    );
                }
            }
        }

        void TriangulateCorner (
            Vector3 bottom, HexCell bottomCell,
            Vector3 left, HexCell leftCell,
            Vector3 right, HexCell rightCell
        ) {
            terrain.CellIndices = new Vector3(bottomCell.Index, leftCell.Index, rightCell.Index);
            Features.AddWall(bottom, bottomCell, left, leftCell, right, rightCell);
            HexEdgeType leftEdgeType = bottomCell.GetEdgeType(leftCell);
            HexEdgeType rightEdgeType = bottomCell.GetEdgeType(rightCell);

            if (leftEdgeType == HexEdgeType.Slope) {
                if (rightEdgeType == HexEdgeType.Slope) {
                    TriangulateCornerTerraces(
                        bottom, bottomCell, left, leftCell, right, rightCell
                    );
                }
                else if (rightEdgeType == HexEdgeType.Flat) {
                    TriangulateCornerTerraces(
                        left, leftCell, right, rightCell, bottom, bottomCell
                    );
                }
                else {
                    TriangulateCornerTerracesCliff(
                        bottom, bottomCell, left, leftCell, right, rightCell
                    );
                }
            }
            else if (rightEdgeType == HexEdgeType.Slope) {
                if (leftEdgeType == HexEdgeType.Flat) {
                    TriangulateCornerTerraces(
                        right, rightCell, bottom, bottomCell, left, leftCell
                    );
                }
                else {
                    TriangulateCornerCliffTerraces(
                        bottom, bottomCell, left, leftCell, right, rightCell
                    );
                }
            }
            else if (leftCell.GetEdgeType(rightCell) == HexEdgeType.Slope) {
                if (leftCell.Elevation < rightCell.Elevation) {
                    TriangulateCornerCliffTerraces(
                        right, rightCell, bottom, bottomCell, left, leftCell
                    );
                }
                else {
                    TriangulateCornerTerracesCliff(
                        left, leftCell, right, rightCell, bottom, bottomCell
                    );
                }
            }
            else {
                terrain.AddTriangle(bottom, left, right);
                terrain.AddTriangleColor(
                    color1, color2, color3
                );
            }
        }

        void TriangulateEdgeTerraces (
            EdgeVertices begin, HexCell beginCell,
            EdgeVertices end, HexCell endCell, bool hasRoad
        ) {
            terrain.CellIndices = new Vector3(beginCell.Index, endCell.Index, beginCell.Index);
            Roads.CellIndices = terrain.CellIndices;
            EdgeVertices e2 = EdgeVertices.TerraceLerp(begin, end, 1);
            Color c2 = HexMetrics.TerraceLerp(color1, color2, 1);

            TriangulateEdgeStrip(begin, color1, e2, c2, hasRoad);

            for (int i = 2; i < HexMetrics.TerraceSteps; i++) {
                EdgeVertices e1 = e2;
                Color c1 = c2;
                e2 = EdgeVertices.TerraceLerp(begin, end, i);
                c2 = HexMetrics.TerraceLerp(color1, color2, i);
                TriangulateEdgeStrip(e1, c1, e2, c2, hasRoad);
            }

            TriangulateEdgeStrip(e2, c2, end, color2, hasRoad);
        }

        void TriangulateCornerTerraces (
            Vector3 begin, HexCell beginCell,
            Vector3 left, HexCell leftCell,
            Vector3 right, HexCell rightCell
        ) {
            terrain.CellIndices = new Vector3(beginCell.Index, leftCell.Index, rightCell.Index);
            Vector3 v3 = HexMetrics.TerraceLerp(begin, left, 1);
            Vector3 v4 = HexMetrics.TerraceLerp(begin, right, 1);
            Color c3 = HexMetrics.TerraceLerp(color1, color2, 1);
            Color c4 = HexMetrics.TerraceLerp(color1, color3, 1);

            terrain.AddTriangle(begin, v3, v4);
            terrain.AddTriangleColor(color1, c3, c4);

            for (int i = 2; i < HexMetrics.TerraceSteps; i++) {
                Vector3 v1 = v3;
                Vector3 v2 = v4;
                Color c1 = c3;
                Color c2 = c4;
                v3 = HexMetrics.TerraceLerp(begin, left, i);
                v4 = HexMetrics.TerraceLerp(begin, right, i);
                c3 = HexMetrics.TerraceLerp(color1, color2, i);
                c4 = HexMetrics.TerraceLerp(color1, color3, i);
                terrain.AddQuad(v1, v2, v3, v4);
                terrain.AddQuadColor(c1, c2, c3, c4);
            }

            terrain.AddQuad(v3, v4, left, right);
            terrain.AddQuadColor(c3, c4, color2, color3);
        }

        void TriangulateCornerTerracesCliff (
            Vector3 begin, HexCell beginCell,
            Vector3 left, HexCell leftCell,
            Vector3 right, HexCell rightCell
        ) {
            terrain.CellIndices = new Vector3(beginCell.Index, leftCell.Index, rightCell.Index);
            float b = 1f / (rightCell.Elevation - beginCell.Elevation);
            if (b < 0) {
                b = -b;
            }
            Vector3 boundary = Vector3.Lerp(
                HexMetrics.Perturb(begin), HexMetrics.Perturb(right), b
            );
            Color boundaryColor = Color.Lerp(color1, color3, b);

            TriangulateBoundaryTriangle(
                begin, color1, left, color2, boundary, boundaryColor
            );

            if (leftCell.GetEdgeType(rightCell) == HexEdgeType.Slope) {
                TriangulateBoundaryTriangle(
                    left, color2, right, color3, boundary, boundaryColor
                );
            }
            else {
                terrain.AddTriangleUnperturbed(
                    HexMetrics.Perturb(left), HexMetrics.Perturb(right), boundary
                );
                terrain.AddTriangleColor(
                    color2, color3, boundaryColor
                );
            }
        }

        void TriangulateCornerCliffTerraces (
            Vector3 begin, HexCell beginCell,
            Vector3 left, HexCell leftCell,
            Vector3 right, HexCell rightCell
        ) {
            terrain.CellIndices = new Vector3(beginCell.Index, leftCell.Index, rightCell.Index);
            float b = 1f / (leftCell.Elevation - beginCell.Elevation);
            if (b < 0) {
                b = -b;
            }
            Vector3 boundary = Vector3.Lerp(
                HexMetrics.Perturb(begin), HexMetrics.Perturb(left), b
            );
            Color boundaryColor = Color.Lerp(color1, color2, b);

            TriangulateBoundaryTriangle(
                right, color3, begin, color1, boundary, boundaryColor
            );

            if (leftCell.GetEdgeType(rightCell) == HexEdgeType.Slope) {
                TriangulateBoundaryTriangle(
                    left, color2, right, color3, boundary, boundaryColor
                );
            }
            else {
                terrain.AddTriangleUnperturbed(
                    HexMetrics.Perturb(left), HexMetrics.Perturb(right), boundary
                );
                terrain.AddTriangleColor(
                    color2, color3, boundaryColor
                );
            }
        }

        void TriangulateBoundaryTriangle (
            Vector3 begin, Color beginColor,
            Vector3 left, Color leftColor,
            Vector3 boundary, Color boundaryColor
        ) {
            Vector3 v2 = HexMetrics.Perturb(HexMetrics.TerraceLerp(begin, left, 1));
            Color c2 = HexMetrics.TerraceLerp(beginColor, leftColor, 1);

            terrain.AddTriangleUnperturbed(HexMetrics.Perturb(begin), v2, boundary);
            terrain.AddTriangleColor(beginColor, c2, boundaryColor);

            for (int i = 2; i < HexMetrics.TerraceSteps; i++) {
                Vector3 v1 = v2;
                Color c1 = c2;
                v2 = HexMetrics.Perturb(HexMetrics.TerraceLerp(begin, left, i));
                c2 = HexMetrics.TerraceLerp(beginColor, leftColor, i);
                terrain.AddTriangleUnperturbed(v1, v2, boundary);
                terrain.AddTriangleColor(c1, c2, boundaryColor);
            }

            terrain.AddTriangleUnperturbed(v2, HexMetrics.Perturb(left), boundary);
            terrain.AddTriangleColor(c2, leftColor, boundaryColor);
        }

        void TriangulateEdgeFan (Vector3 center, EdgeVertices edge, Color color) {
            terrain.AddTriangle(center, edge.V1, edge.V2);
            terrain.AddTriangleColor(color);
            terrain.AddTriangle(center, edge.V2, edge.V3);
            terrain.AddTriangleColor(color);
            terrain.AddTriangle(center, edge.V3, edge.V4);
            terrain.AddTriangleColor(color);
            terrain.AddTriangle(center, edge.V4, edge.V5);
            terrain.AddTriangleColor(color);
        }

        void TriangulateEdgeStrip (
            EdgeVertices e1, Color c1,
            EdgeVertices e2, Color c2, bool hasRoad = false
        ) {
            terrain.AddQuad(e1.V1, e1.V2, e2.V1, e2.V2);
            terrain.AddQuadColor(c1, c2);
            terrain.AddQuad(e1.V2, e1.V3, e2.V2, e2.V3);
            terrain.AddQuadColor(c1, c2);
            terrain.AddQuad(e1.V3, e1.V4, e2.V3, e2.V4);
            terrain.AddQuadColor(c1, c2);
            terrain.AddQuad(e1.V4, e1.V5, e2.V4, e2.V5);
            terrain.AddQuadColor(c1, c2);
            if (hasRoad) TriangulateRoadSegment(e1.V2, e1.V3, e1.V4, e2.V2, e2.V3, e2.V4, c1, c2);
        }

        void TriangulateRiverQuad (
            Vector3 v1, Vector3 v2, Vector3 v3, Vector3 v4,
            float y, float v, bool reversed
        ) {
            TriangulateRiverQuad(v1, v2, v3, v4, y, y, v, reversed);
        }

        void TriangulateRiverQuad (
            Vector3 v1, Vector3 v2, Vector3 v3, Vector3 v4,
            float y1, float y2, float v, bool reversed
        ) {
            v1.y = v2.y = y1;
            v3.y = v4.y = y2;
            rivers.AddQuad(v1, v2, v3, v4);
            rivers.AddQuadCellData(rivers.CellIndices, color1, rivers.CellIndices.x == rivers.CellIndices.y ? color1 : color2);
            if (reversed) {
                rivers.AddQuadUV(1f, 0f, 0.8f - v, 0.6f - v);
            }
            else {
                rivers.AddQuadUV(0f, 1f, v, v + 0.2f);
            }
        }

        public HexMesh Water { get; private set; }
        public HexMesh WaterShore { get; private set; }
        public HexMesh Estuaries { get; private set; }

        void InitializeWater()
        {
            Water = CreateMesh("Water", Grid.WaterMaterial, false);
            WaterShore = CreateMesh("Water Shore", Grid.WaterShoreMaterial, false);
            Estuaries = CreateMesh("Estuaries", Grid.EstuaryMaterial, false);
            Estuaries.useUV2Coordinates = true;
        }

        void TriangulateWater(HexDirection direction, HexCell cell, Vector3 center)
        {
            center.y = cell.WaterSurfaceY;
            HexCell neighbor = cell.GetNeighbor(direction);
            if (neighbor != null && !neighbor.IsUnderwater)
                TriangulateWaterShore(direction, cell, neighbor, center);
            else
                TriangulateOpenWater(direction, cell, neighbor, center);
        }

        void TriangulateOpenWater(HexDirection direction, HexCell cell, HexCell neighbor, Vector3 center)
        {
            Vector3 c1 = center + HexMetrics.GetFirstWaterCorner(direction);
            Vector3 c2 = center + HexMetrics.GetSecondWaterCorner(direction);
            Water.AddTriangle(center, c1, c2);
            Water.AddTriangleUV(Vector2.zero, Vector2.zero, Vector2.zero);
            if (direction > HexDirection.SE || neighbor == null) return;
            Vector3 bridge = HexMetrics.GetWaterBridge(direction);
            Vector3 e1 = c1 + bridge, e2 = c2 + bridge;
            Vector3 indices = new Vector3(cell.Index, neighbor.Index, cell.Index);
            Water.AddQuad(c1, c2, e1, e2);
            Water.AddQuadCellData(indices, color1, color2);
            Water.AddQuadUV(0, 0, 0, 0);
            HexCell nextNeighbor = cell.GetNeighbor(direction.Next());
            if (direction > HexDirection.E || nextNeighbor == null || !nextNeighbor.IsUnderwater) return;
            Water.AddTriangle(c2, e2, c2 + HexMetrics.GetWaterBridge(direction.Next()));
            indices.z = nextNeighbor.Index;
            Water.AddTriangleCellData(indices, color1, color2, color3);
            Water.AddTriangleUV(Vector2.zero, Vector2.zero, Vector2.zero);
        }

        void TriangulateWaterShore(HexDirection direction, HexCell cell, HexCell neighbor, Vector3 center)
        {
            var e1 = new EdgeVertices(center + HexMetrics.GetFirstWaterCorner(direction),
                center + HexMetrics.GetSecondWaterCorner(direction));
            Water.AddTriangle(center, e1.V1, e1.V2);
            Water.AddTriangle(center, e1.V2, e1.V3);
            Water.AddTriangle(center, e1.V3, e1.V4);
            Water.AddTriangle(center, e1.V4, e1.V5);
            for (int i = 0; i < 4; i++) Water.AddTriangleUV(Vector2.zero, Vector2.zero, Vector2.zero);
            Vector3 center2 = Grid.PositionNear(neighbor.Position, cell.Position.x);
            center2.y = center.y;
            var e2 = new EdgeVertices(center2 + HexMetrics.GetSecondSolidCorner(direction.Opposite()),
                center2 + HexMetrics.GetFirstSolidCorner(direction.Opposite()));
            WaterShore.CellIndices = Estuaries.CellIndices = new Vector3(cell.Index, neighbor.Index, cell.Index);
            if (cell.HasRiverThroughEdge(direction))
                TriangulateEstuary(e1, e2, cell.HasIncomingRiver && cell.IncomingRiver == direction);
            else
            {
                WaterShore.AddQuad(e1.V1, e1.V2, e2.V1, e2.V2);
                WaterShore.AddQuadCellData(WaterShore.CellIndices, color1, color2);
                WaterShore.AddQuad(e1.V2, e1.V3, e2.V2, e2.V3);
                WaterShore.AddQuadCellData(WaterShore.CellIndices, color1, color2);
                WaterShore.AddQuad(e1.V3, e1.V4, e2.V3, e2.V4);
                WaterShore.AddQuadCellData(WaterShore.CellIndices, color1, color2);
                WaterShore.AddQuad(e1.V4, e1.V5, e2.V4, e2.V5);
                WaterShore.AddQuadCellData(WaterShore.CellIndices, color1, color2);
                for (int i = 0; i < 4; i++) WaterShore.AddQuadUV(0, 0, 0, 1);
            }
            HexCell nextNeighbor = cell.GetNeighbor(direction.Next());
            if (nextNeighbor == null) return;
            Vector3 v3 = Grid.PositionNear(nextNeighbor.Position, cell.Position.x) + (nextNeighbor.IsUnderwater ?
                HexMetrics.GetFirstWaterCorner(direction.Previous()) :
                HexMetrics.GetFirstSolidCorner(direction.Previous()));
            v3.y = center.y;
            WaterShore.AddTriangle(e1.V5, e2.V5, v3);
            WaterShore.AddTriangleCellData(new Vector3(cell.Index, neighbor.Index, nextNeighbor.Index), color1, color2, color3);
            WaterShore.AddTriangleUV(Vector2.zero, Vector2.up,
                new Vector2(0, nextNeighbor.IsUnderwater ? 0 : 1));
        }

        void TriangulateEstuary(EdgeVertices e1, EdgeVertices e2, bool incomingRiver)
        {
            WaterShore.AddTriangle(e2.V1, e1.V2, e1.V1);
            WaterShore.AddTriangleCellData(WaterShore.CellIndices, color2, color1, color1);
            WaterShore.AddTriangle(e2.V5, e1.V5, e1.V4);
            WaterShore.AddTriangleCellData(WaterShore.CellIndices, color2, color1, color1);
            WaterShore.AddTriangleUV(Vector2.up, Vector2.zero, Vector2.zero);
            WaterShore.AddTriangleUV(Vector2.up, Vector2.zero, Vector2.zero);
            Estuaries.AddQuad(e2.V1, e1.V2, e2.V2, e1.V3);
            Estuaries.AddQuadCellData(Estuaries.CellIndices, color2, color1, color2, color1);
            Estuaries.AddTriangle(e1.V3, e2.V2, e2.V4);
            Estuaries.AddTriangleCellData(Estuaries.CellIndices, color1, color2, color2);
            Estuaries.AddQuad(e1.V3, e1.V4, e2.V4, e2.V5);
            Estuaries.AddQuadCellData(Estuaries.CellIndices, color1, color2);
            Estuaries.AddQuadUV(Vector2.up, Vector2.zero, Vector2.one, Vector2.zero);
            Estuaries.AddTriangleUV(Vector2.zero, Vector2.one, Vector2.one);
            Estuaries.AddQuadUV(Vector2.zero, Vector2.zero, Vector2.one, Vector2.up);
            if (incomingRiver)
            {
                Estuaries.AddQuadUV2(new Vector2(1.5f, 1), new Vector2(0.7f, 1.15f),
                    new Vector2(1, 0.8f), new Vector2(0.5f, 1.1f));
                Estuaries.AddTriangleUV2(new Vector2(0.5f, 1.1f), new Vector2(1, 0.8f), new Vector2(0, 0.8f));
                Estuaries.AddQuadUV2(new Vector2(0.5f, 1.1f), new Vector2(0.3f, 1.15f),
                    new Vector2(0, 0.8f), new Vector2(-0.5f, 1));
            }
            else
            {
                Estuaries.AddQuadUV2(new Vector2(-0.5f, -0.2f), new Vector2(0.3f, -0.35f),
                    Vector2.zero, new Vector2(0.5f, -0.3f));
                Estuaries.AddTriangleUV2(new Vector2(0.5f, -0.3f), Vector2.zero, Vector2.right);
                Estuaries.AddQuadUV2(new Vector2(0.5f, -0.3f), new Vector2(0.7f, -0.35f),
                    Vector2.right, new Vector2(1.5f, -0.2f));
            }
        }

        void TriangulateWaterfallInWater(Vector3 v1, Vector3 v2, Vector3 v3, Vector3 v4,
            float y1, float y2, float waterY)
        {
            v1.y = v2.y = y1;
            v3.y = v4.y = y2;
            v1 = HexMetrics.Perturb(v1);
            v2 = HexMetrics.Perturb(v2);
            v3 = HexMetrics.Perturb(v3);
            v4 = HexMetrics.Perturb(v4);
            float t = (waterY - y2) / (y1 - y2);
            v3 = Vector3.Lerp(v3, v1, t);
            v4 = Vector3.Lerp(v4, v2, t);
            rivers.AddQuadUnperturbed(v1, v2, v3, v4);
            rivers.AddQuadCellData(rivers.CellIndices, color1, color2);
            rivers.AddQuadUV(0, 1, 0.8f, 1);
        }
    }
}
