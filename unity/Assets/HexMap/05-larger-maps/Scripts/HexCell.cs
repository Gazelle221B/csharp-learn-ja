using UnityEngine;
namespace CSharpLearn.HexMap.LargerMaps
{
    public sealed class HexCell : MonoBehaviour
    {
        public HexCoordinates Coordinates;
        public HexGridChunk Chunk { get; internal set; }
        [SerializeField] Color color = Color.white;
        public Color Color
        {
            get => color;
            set
            {
                if (color == value) return;
                color = value;
                Refresh();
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
                elevation = value;
                Vector3 position = transform.localPosition;
                position.y = value * HexMetrics.ElevationStep;
                HexMetrics.NoiseSource = GetComponentInParent<HexGrid>().NoiseTexture;
                position.y += (HexMetrics.SampleNoise(position).y * 2f - 1f) * HexMetrics.ElevationPerturbStrength;
                transform.localPosition = position;
                Refresh();
            }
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
    }
}
