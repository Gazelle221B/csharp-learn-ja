using System.IO;
using UnityEngine;
namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexCell : MonoBehaviour
    {
        public HexGrid Grid { get; internal set; }
        public int ColumnIndex { get; internal set; }
        public int Index { get; internal set; }
        public HexCellShaderData ShaderData { get; internal set; }
        public int VisibilityCount { get; private set; }
        public bool Explorable { get; set; }
        bool explored;
        public bool IsVisible => VisibilityCount > 0 && Explorable;
        public bool IsExplored { get => explored && Explorable; private set => explored = value; }
        public int ViewElevation => Mathf.Max(elevation, waterLevel);
        internal void ResetVisibility()
        {
            VisibilityCount = 0;
            ShaderData.RefreshVisibility(this);
        }
        public void IncreaseVisibility()
        {
            VisibilityCount++;
            if (VisibilityCount == 1)
            {
                IsExplored = true;
                ShaderData.RefreshVisibility(this);
            }
        }
        public void DecreaseVisibility()
        {
            if (VisibilityCount == 0) throw new System.InvalidOperationException("Visibility must have a matching increase.");
            VisibilityCount--;
            if (VisibilityCount == 0) ShaderData.RefreshVisibility(this);
        }
        public HexUnit Unit { get; internal set; }
        internal int VisionPhase, VisionDistance;
        internal HexCell NextWithSameVisionDistance;
        public int SearchPhase { get; set; }
        public int Distance { get; set; } = int.MaxValue;
        public HexCell PathFrom { get; set; }
        public int SearchHeuristic { get; set; }
        public int SearchPriority => Distance + SearchHeuristic;
        internal HexCell NextWithSamePriority { get; set; }

        public HexCoordinates Coordinates;
        public HexGridChunk Chunk { get; internal set; }
        [SerializeField] int terrainTypeIndex;
        public Color Color => HexGrid.Palette[terrainTypeIndex];
        public int TerrainTypeIndex
        {
            get => terrainTypeIndex;
            set
            {
                if (value < 0 || value >= HexGrid.Palette.Count)
                    throw new System.ArgumentOutOfRangeException(nameof(value));
                if (terrainTypeIndex == value) return;
                terrainTypeIndex = value;
                ShaderData?.RefreshTerrain(this);
            }
        }
        public Vector3 Position => transform.localPosition;
        [SerializeField] int elevation = int.MinValue;
        public int Elevation
        {
            get => elevation;
            set
            {
                if (elevation == value) return;
                int previousViewElevation = ViewElevation;
                elevation = value;
                if (ViewElevation != previousViewElevation) ShaderData?.ViewElevationChanged();
                RefreshPosition();
                ValidateRivers();
                for (int i = 0; i < roads.Length; i++)
                    if (roads[i] && GetElevationDifference((HexDirection)i) > 1) SetRoad(i, false);
                Refresh();
            }
        }
        void RefreshPosition()
        {
            Vector3 position = transform.localPosition;
            position.y = elevation * HexMetrics.ElevationStep;
            HexMetrics.NoiseSource = Grid.NoiseTexture;
            HexMetrics.WrapSize = Grid.WrapSize;
            position.y += (HexMetrics.SampleNoise(position).y * 2f - 1f) * HexMetrics.ElevationPerturbStrength;
            transform.localPosition = position;
            Unit?.ValidateLocation();
        }

        internal void WriteSave(BinaryWriter writer)
        {
            writer.Write((byte)terrainTypeIndex);
            writer.Write(checked((byte)(elevation + 127)));
            writer.Write(checked((byte)waterLevel));
            writer.Write((byte)urbanLevel);
            writer.Write((byte)farmLevel);
            writer.Write((byte)plantLevel);
            writer.Write((byte)SpecialIndex);
            writer.Write(walled);
            writer.Write(EncodeRiver(hasIncomingRiver, incomingRiver));
            writer.Write(EncodeRiver(hasOutgoingRiver, outgoingRiver));

            int roadFlags = 0;
            for (int i = 0; i < roads.Length; i++)
                if (roads[i]) roadFlags |= 1 << i;
            writer.Write((byte)roadFlags);
            writer.Write(IsExplored);
        }

        static byte EncodeRiver(bool exists, HexDirection direction) =>
            exists ? (byte)(128 + (int)direction) : (byte)0;

        internal void ApplySave(HexCellSaveData data)
        {
            // 塗るときの検査は省き、ファイルで確かめた値をまとめて戻します。
            IsExplored = data.Explored;
            VisibilityCount = 0;
            terrainTypeIndex = data.Terrain;
            elevation = data.Elevation;
            waterLevel = data.Water;
            urbanLevel = data.Urban;
            farmLevel = data.Farm;
            plantLevel = data.Plant;
            specialIndex = data.Special;
            walled = data.Walled;
            hasIncomingRiver = data.Incoming >= 128;
            incomingRiver = hasIncomingRiver ? (HexDirection)(data.Incoming - 128) : default;
            hasOutgoingRiver = data.Outgoing >= 128;
            outgoingRiver = hasOutgoingRiver ? (HexDirection)(data.Outgoing - 128) : default;
            for (int i = 0; i < roads.Length; i++)
                roads[i] = data.HasRoad((HexDirection)i);
            RefreshPosition();
            ShaderData.RefreshTerrain(this);
            ShaderData.RefreshVisibility(this);
        }

        [SerializeField] bool[] roads = new bool[6];
        public bool HasRoads => System.Array.Exists(roads, road => road);
        public bool HasRoadThroughEdge(HexDirection direction) => roads[(int)direction];
        public int GetElevationDifference(HexDirection direction) =>
            Mathf.Abs(elevation - GetNeighbor(direction).elevation);
        public void AddRoad(HexDirection direction)
        {
            HexCell neighbor = GetNeighbor(direction);
            if (neighbor != null && !roads[(int)direction] && !HasRiverThroughEdge(direction) &&
                !IsSpecial && !neighbor.IsSpecial && GetElevationDifference(direction) <= 1) SetRoad((int)direction, true);
        }
        public void RemoveRoads()
        {
            for (int i = 0; i < roads.Length; i++)
                if (roads[i]) SetRoad(i, false);
        }
        void SetRoad(int index, bool state)
        {
            roads[index] = state;
            HexCell neighbor = neighbors[index];
            neighbor.roads[(int)((HexDirection)index).Opposite()] = state;
            neighbor.Chunk?.Refresh();
            Chunk?.Refresh();
        }
        public HexDirection RiverBeginOrEndDirection => hasIncomingRiver ? incomingRiver : outgoingRiver;
        [SerializeField] bool hasIncomingRiver, hasOutgoingRiver;
        [SerializeField] HexDirection incomingRiver, outgoingRiver;
        public bool HasIncomingRiver => hasIncomingRiver;
        public bool HasOutgoingRiver => hasOutgoingRiver;
        public bool HasRiver => hasIncomingRiver || hasOutgoingRiver;
        public bool HasRiverBeginOrEnd => hasIncomingRiver != hasOutgoingRiver;
        public HexDirection IncomingRiver => incomingRiver;
        public HexDirection OutgoingRiver => outgoingRiver;
        public float StreamBedY => (elevation + HexMetrics.StreamBedElevationOffset) * HexMetrics.ElevationStep;
        public float RiverSurfaceY => (elevation + HexMetrics.WaterElevationOffset) * HexMetrics.ElevationStep;
        public bool HasRiverThroughEdge(HexDirection direction) =>
            hasIncomingRiver && incomingRiver == direction || hasOutgoingRiver && outgoingRiver == direction;
        public void SetOutgoingRiver(HexDirection direction)
        {
            if (hasOutgoingRiver && outgoingRiver == direction) return;
            HexCell neighbor = GetNeighbor(direction);
            if (!IsValidRiverDestination(neighbor)) return;
            RemoveOutgoingRiver();
            if (hasIncomingRiver && incomingRiver == direction) RemoveIncomingRiver();
            hasOutgoingRiver = true;
            outgoingRiver = direction;
            specialIndex = 0;
            Chunk?.Refresh();
            neighbor.RemoveIncomingRiver();
            neighbor.hasIncomingRiver = true;
            neighbor.incomingRiver = direction.Opposite();
            neighbor.specialIndex = 0;
            neighbor.Chunk?.Refresh();
            SetRoad((int)direction, false);
        }
        public void RemoveOutgoingRiver()
        {
            if (!hasOutgoingRiver) return;
            hasOutgoingRiver = false;
            Chunk?.Refresh();
            HexCell neighbor = GetNeighbor(outgoingRiver);
            neighbor.hasIncomingRiver = false;
            neighbor.Chunk?.Refresh();
        }
        public void RemoveIncomingRiver()
        {
            if (!hasIncomingRiver) return;
            hasIncomingRiver = false;
            Chunk?.Refresh();
            HexCell neighbor = GetNeighbor(incomingRiver);
            neighbor.hasOutgoingRiver = false;
            neighbor.Chunk?.Refresh();
        }
        public void RemoveRiver()
        {
            RemoveOutgoingRiver();
            RemoveIncomingRiver();
        }
        void Refresh()
        {
            if (Chunk == null) return;
            Chunk.Refresh();
            foreach (HexCell neighbor in neighbors)
                if (neighbor != null && neighbor.Chunk != null && neighbor.Chunk != Chunk) neighbor.Chunk.Refresh();
        }
        public HexEdgeType GetEdgeType(HexDirection direction) => GetEdgeType(GetNeighbor(direction));
        public HexEdgeType GetEdgeType(HexCell other) => HexMetrics.GetEdgeType(elevation, other.elevation);
        [SerializeField] HexCell[] neighbors = new HexCell[6];
        public HexCell GetNeighbor(HexDirection direction) => neighbors[(int)direction];
        public void SetNeighbor(HexDirection direction, HexCell cell)
        {
            neighbors[(int)direction] = cell;
            cell.neighbors[(int)direction.Opposite()] = this;
        }

        [SerializeField, Range(0, 3)] int urbanLevel;
        public int UrbanLevel
        {
            get => urbanLevel;
            set => SetFeatureLevel(ref urbanLevel, value);
        }
        [SerializeField, Range(0, 3)] int farmLevel;
        public int FarmLevel
        {
            get => farmLevel;
            set => SetFeatureLevel(ref farmLevel, value);
        }
        [SerializeField, Range(0, 3)] int plantLevel;
        public int PlantLevel
        {
            get => plantLevel;
            set => SetFeatureLevel(ref plantLevel, value);
        }

        void SetFeatureLevel(ref int level, int value)
        {
            value = Mathf.Clamp(value, 0, 3);
            if (level == value) return;
            level = value;
            Chunk?.Refresh();
        }

        [SerializeField, Range(0, 3)] int specialIndex;
        public bool IsSpecial => specialIndex > 0;
        public int SpecialIndex
        {
            get => specialIndex;
            set
            {
                value = Mathf.Clamp(value, 0, 3);
                if (specialIndex == value || HasRiver) return;
                specialIndex = value;
                RemoveRoads();
                Chunk?.Refresh();
            }
        }

        [SerializeField] bool walled;
        public bool Walled
        {
            get => walled;
            set
            {
                if (walled == value) return;
                walled = value;
                Refresh();
            }
        }

        [SerializeField] int waterLevel;
        public int WaterLevel
        {
            get => waterLevel;
            set
            {
                if (waterLevel == value) return;
                int previousViewElevation = ViewElevation;
                waterLevel = value;
                if (ViewElevation != previousViewElevation) ShaderData?.ViewElevationChanged();
                ValidateRivers();
                Refresh();
            }
        }
        public bool IsUnderwater => waterLevel > elevation;
        public float WaterSurfaceY => (waterLevel + HexMetrics.WaterElevationOffset) * HexMetrics.ElevationStep;

        bool IsValidRiverDestination(HexCell neighbor) =>
            neighbor != null && (elevation >= neighbor.elevation || waterLevel == neighbor.elevation);

        void ValidateRivers()
        {
            if (hasOutgoingRiver && !IsValidRiverDestination(GetNeighbor(outgoingRiver))) RemoveOutgoingRiver();
            if (hasIncomingRiver && !GetNeighbor(incomingRiver).IsValidRiverDestination(this)) RemoveIncomingRiver();
        }
    }
}
