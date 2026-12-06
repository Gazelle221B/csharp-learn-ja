using UnityEngine;

namespace CSharpLearn.HexMap.CreatingAHexagonalGrid
{
    public sealed class HexCell : MonoBehaviour
    {
        public HexCoordinates Coordinates;
        public Color Color = Color.white;
        public Vector3 Position => transform.localPosition;

    }
}
