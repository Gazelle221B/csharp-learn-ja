using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexUnit : MonoBehaviour
    {
        public const int VisionRange = 3;
        HexCell visionLocation;
        List<HexCell> visibleCells;
        public HexCell VisionLocation => visionLocation;
        void SetVisionLocation(HexCell cell)
        {
            if (visionLocation == cell) return;
            if (visibleCells != null)
            {
                foreach (HexCell visible in visibleCells) visible.DecreaseVisibility();
                ListPool<HexCell>.Add(visibleCells);
                visibleCells = null;
            }
            visionLocation = cell;
            RebuildVision();
        }
        internal void RebuildVision()
        {
            // Counts have been reset by the grid. Keep the actual covered cells for later removal.
            if (visibleCells != null) ListPool<HexCell>.Add(visibleCells);
            visibleCells = visionLocation != null ? Grid.GetVisibleCells(visionLocation, VisionRange) : null;
            if (visibleCells != null)
                foreach (HexCell visible in visibleCells) visible.IncreaseVisibility();
        }
        public const float TravelSpeed = 4f;
        public const float RotationSpeed = 180f;
        HexCell location;
        float orientation, elapsed;
        Quaternion fromRotation, toRotation;
        List<HexCell> pathToTravel;
        Coroutine travelRoutine;
        int travelCellIndex;
        public HexGrid Grid { get; internal set; }
        public bool IsTraveling => pathToTravel != null;
        public bool TravelPaused { get; set; }
        public float RotationDuration { get; private set; }
        public event Action<HexCell> TravelCellChanged;
        public event Action TravelFinished;

        public HexCell Location
        {
            get => location;
            set
            {
                if (value == null || value.Unit != null && value.Unit != this ||
                    Grid != null && Grid.GetCell(value.Coordinates) != value)
                    throw new ArgumentException("The unit needs an unoccupied cell on its map.");
                FinishTravel();
                if (location != null) location.Unit = null;
                location = value;
                location.Unit = this;
                SetVisionLocation(location);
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
        public int Speed => 24;
        public bool IsValidDestination(HexCell cell) =>
            cell != null && cell.IsExplored && !cell.IsUnderwater && cell.Unit == null;
        public int GetMoveCost(HexCell fromCell, HexCell toCell, HexDirection direction)
        {
            if (!IsValidDestination(toCell)) return -1;
            HexEdgeType edge = fromCell.GetEdgeType(toCell);
            if (edge == HexEdgeType.Cliff) return -1;
            if (fromCell.HasRoadThroughEdge(direction)) return 1;
            if (fromCell.Walled != toCell.Walled) return -1;
            return (edge == HexEdgeType.Flat ? 5 : 10) +
                toCell.UrbanLevel + toCell.FarmLevel + toCell.PlantLevel;
        }
        public void ValidateLocation()
        {
            if (location == null || IsTraveling) return;
            if (Grid != null) transform.SetParent(Grid.GetColumn(location.ColumnIndex), false);
            transform.localPosition = location.Position;
        }

        // Copy the search result before the UI clears its preview. This unit owns the pooled copy.
        public void Travel(IReadOnlyList<HexCell> path)
        {
            if (path == null || path.Count < 2 || path[0] != location)
                throw new ArgumentException("A journey starts at the unit and needs a destination.", nameof(path));
            for (int i = 1; i < path.Count; i++)
            {
                HexCell cell = path[i];
                if (cell == null || Grid == null || Grid.GetCell(cell.Coordinates) != cell ||
                    !IsValidDestination(cell) ||
                    path[i - 1].Coordinates.DistanceTo(cell.Coordinates, Grid.WrapSize) != 1)
                    throw new ArgumentException("Use an unoccupied, connected path on this map.", nameof(path));
            }
            FinishTravel();
            pathToTravel = ListPool<HexCell>.Get();
            for (int i = 0; i < path.Count; i++) pathToTravel.Add(path[i]);
            location.Unit = null;
            location = pathToTravel[^1];
            location.Unit = this;
            transform.localPosition = pathToTravel[0].Position;
            fromRotation = transform.localRotation;
            Vector3 start = pathToTravel[0].Position;
            Vector3 direction = Grid.PositionNear(pathToTravel[1].Position, start.x) - start;
            direction.y = 0f;
            toRotation = Quaternion.LookRotation(direction);
            RotationDuration = Quaternion.Angle(fromRotation, toRotation) / RotationSpeed;
            elapsed = 0f;
            travelCellIndex = 0;
            SetVisionLocation(pathToTravel[0]);
            TravelCellChanged?.Invoke(pathToTravel[0]);
            travelRoutine = StartCoroutine(TravelPath());
        }

        IEnumerator TravelPath()
        {
            while (IsTraveling)
            {
                yield return null;
                if (!TravelPaused) AdvanceTravel(Time.deltaTime);
            }
            travelRoutine = null;
        }

        // The coroutine, tests, and fixed-time photographs all advance the same clock.
        public void AdvanceTravel(float seconds)
        {
            if (!float.IsFinite(seconds) || seconds < 0f)
                throw new ArgumentOutOfRangeException(nameof(seconds));
            if (!IsTraveling) return;
            elapsed += seconds;
            if (elapsed < RotationDuration)
            {
                transform.localRotation = Quaternion.Slerp(fromRotation, toRotation, elapsed / RotationDuration);
                orientation = transform.localEulerAngles.y;
                return;
            }
            transform.localRotation = toRotation;
            float progress = (elapsed - RotationDuration) * TravelSpeed;
            while (travelCellIndex < Mathf.Min(Mathf.FloorToInt(progress) + 1, pathToTravel.Count - 1))
            {
                SetVisionLocation(pathToTravel[++travelCellIndex]);
                TravelCellChanged?.Invoke(visionLocation);
            }
            if (progress >= pathToTravel.Count)
            {
                ApplyTravelPose(pathToTravel.Count - 1, 1f);
                FinishTravel();
                return;
            }
            int segment = Mathf.FloorToInt(progress);
            ApplyTravelPose(segment, progress - segment);
        }

        (Vector3 a, Vector3 b, Vector3 c) GetTravelCurve(int segment)
        {
            Vector3 b = pathToTravel[segment].Position;
            Vector3 a = segment == 0 ? b : (Grid.PositionNear(pathToTravel[segment - 1].Position, b.x) + b) * 0.5f;
            Vector3 c = segment == pathToTravel.Count - 1 ? b : (b + Grid.PositionNear(pathToTravel[segment + 1].Position, b.x)) * 0.5f;
            return (a, b, c);
        }

        void ApplyTravelPose(int segment, float t)
        {
            var (a, b, c) = GetTravelCurve(segment);
            Transform column = Grid.GetColumn(pathToTravel[segment].ColumnIndex);
            if (transform.parent != column) transform.SetParent(column, false);
            transform.localPosition = Bezier.GetPoint(a, b, c, t);
            Vector3 direction = Bezier.GetDerivative(a, b, c, t);
            direction.y = 0f;
            if (direction.sqrMagnitude < 0.000001f)
            {
                direction = c - a;
                direction.y = 0f;
            }
            if (direction.sqrMagnitude > 0.000001f)
                transform.localRotation = Quaternion.LookRotation(direction);
            orientation = transform.localEulerAngles.y;
        }

        void OnDrawGizmos()
        {
            if (pathToTravel == null) return;
            Color previousColor = Gizmos.color;
            Gizmos.color = new Color(0.26f, 0.76f, 1f);
            for (int segment = 0; segment < pathToTravel.Count; segment++)
            {
                var (a, b, c) = GetTravelCurve(segment);
                for (int sample = 0; sample <= 10; sample++)
                    Gizmos.DrawSphere(Grid.GetColumn(pathToTravel[segment].ColumnIndex).TransformPoint(Bezier.GetPoint(a, b, c, sample / 10f)), 0.5f);
            }
            Gizmos.color = previousColor;
        }

        void FinishTravel()
        {
            if (pathToTravel == null) return;
            if (travelRoutine != null) StopCoroutine(travelRoutine);
            travelRoutine = null;
            ListPool<HexCell>.Add(pathToTravel);
            pathToTravel = null;
            ValidateLocation();
            SetVisionLocation(location);
            TravelFinished?.Invoke();
        }
        void OnDisable() => FinishTravel();
        void OnEnable() => ValidateLocation();
        public void Die()
        {
            if (Grid != null) Grid.RemoveUnit(this);
            else { ReleaseLocation(); Destroy(gameObject); }
        }
        internal void ReleaseLocation()
        {
            FinishTravel();
            SetVisionLocation(null);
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
