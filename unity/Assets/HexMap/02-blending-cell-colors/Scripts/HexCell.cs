using UnityEngine;

namespace CSharpLearn.HexMap.BlendingCellColors
{
    public sealed class HexCell : MonoBehaviour
    {
        public HexCoordinates Coordinates;
        public Color Color = Color.white;
        public Vector3 Position => transform.localPosition;
        [SerializeField] HexCell[] neighbors = new HexCell[6];
        public HexCell GetNeighbor(HexDirection direction) => neighbors[(int)direction];
        public void SetNeighbor(HexDirection direction, HexCell cell)
        {
            neighbors[(int)direction] = cell;
            cell.neighbors[(int)direction.Opposite()] = this;
        }
    }
}
