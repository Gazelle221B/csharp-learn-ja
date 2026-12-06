using System;
using UnityEngine;
namespace CSharpLearn.HexMap.Units
{
    public sealed class HexUnit : MonoBehaviour
    {
        HexCell location;
        float orientation;
        public HexGrid Grid { get; internal set; }
        public HexCell Location
        {
            get => location;
            set
            {
                if (value == null || value.Unit != null && value.Unit != this ||
                    Grid != null && Grid.GetCell(value.Coordinates) != value)
                    throw new ArgumentException("The unit needs an unoccupied cell on its map.");
                if (location != null) location.Unit = null;
                location = value;
                location.Unit = this;
                ValidateLocation();
            }
        }
        public float Orientation
        {
            get => orientation;
            set
            {
                if (!float.IsFinite(value)) throw new ArgumentOutOfRangeException(nameof(value));
                orientation = value;
                transform.localRotation = Quaternion.Euler(0, value, 0);
            }
        }
        public bool IsValidDestination(HexCell cell) => cell != null && !cell.IsUnderwater && cell.Unit == null;
        public void ValidateLocation()
        {
            if (location != null) transform.localPosition = location.Position;
        }
        public void Die()
        {
            if (Grid != null) Grid.RemoveUnit(this);
            else { ReleaseLocation(); Destroy(gameObject); }
        }
        internal void ReleaseLocation()
        {
            if (location != null && location.Unit == this) location.Unit = null;
            location = null;
        }
        void OnDestroy()
        {
            ReleaseLocation();
            if (Grid != null) Grid.ForgetUnit(this);
        }
    }
}
