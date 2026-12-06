using UnityEngine;
namespace CSharpLearn.HexMap.Irregularity
{
    public sealed class HexCell : MonoBehaviour
    {
        public HexCoordinates Coordinates;
        public Color Color = Color.white;
        public Vector3 Position => transform.localPosition;
        [SerializeField] int elevation;
        public int Elevation
        {
            get => elevation;
            set
            {
                elevation = value;
                Vector3 position = transform.localPosition;
                position.y = value * HexMetrics.ElevationStep;
                HexMetrics.NoiseSource = GetComponentInParent<HexGrid>().NoiseTexture;
                position.y += (HexMetrics.SampleNoise(position).y * 2f - 1f) * HexMetrics.ElevationPerturbStrength;
                transform.localPosition = position;
            }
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
