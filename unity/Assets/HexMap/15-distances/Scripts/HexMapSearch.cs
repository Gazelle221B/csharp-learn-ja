using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.HexMap.Distances
{
    public sealed class HexMapSearch : MonoBehaviour
    {
        HexGrid grid;
        Coroutine running;
        readonly List<HexCell> settledCells = new();

        public bool IsSearching => running != null;
        public IReadOnlyList<HexCell> SettledCells => settledCells;

        internal void Initialize(HexGrid owner) => grid = owner;
        internal HexSearchOverlay Overlay { get; set; }

        public void MeasureDirectly(HexCell start, bool animate = true) => Begin(start, Measure(start), animate);
        public void FindStepsTo(HexCell start, bool animate = true) => Begin(start, SearchSteps(start), animate);
        public void FindDistancesTo(HexCell start, bool animate = true) => Begin(start, SearchCosts(start), animate);

        public void Clear()
        {
            if (running != null)
            {
                StopCoroutine(running);
                running = null;
            }
            settledCells.Clear();
            if (grid.Cells == null) return;
            foreach (HexCell cell in grid.Cells)
                if (cell.Distance != int.MaxValue) SetDistance(cell, int.MaxValue);
        }

        void OnDisable() => Clear();

        void Begin(HexCell start, IEnumerator steps, bool animate)
        {
            if (start == null || grid.GetCell(start.Coordinates) != start) return;
            Clear();
            if (animate) running = StartCoroutine(Animate(steps));
            else while (steps.MoveNext()) { }
        }

        IEnumerator Animate(IEnumerator steps)
        {
            var delay = new WaitForSecondsRealtime(1f / 60f);
            yield return delay;
            while (steps.MoveNext()) yield return delay;
            running = null;
        }

        IEnumerator Measure(HexCell start)
        {
            foreach (HexCell cell in grid.Cells)
            {
                SetDistance(cell, start.Coordinates.DistanceTo(cell.Coordinates));
                settledCells.Add(cell);
                yield return null;
            }
        }

        IEnumerator SearchSteps(HexCell start)
        {
            var frontier = new Queue<HexCell>();
            SetDistance(start, 0);
            frontier.Enqueue(start);
            while (frontier.Count > 0)
            {
                HexCell current = frontier.Dequeue();
                settledCells.Add(current);
                for (HexDirection direction = HexDirection.NE; direction <= HexDirection.NW; direction++)
                {
                    HexCell neighbor = current.GetNeighbor(direction);
                    if (neighbor == null || neighbor.Distance != int.MaxValue || neighbor.IsUnderwater ||
                        current.GetEdgeType(neighbor) == HexEdgeType.Cliff) continue;
                    SetDistance(neighbor, current.Distance + 1);
                    frontier.Enqueue(neighbor);
                }
                yield return null;
            }
        }

        IEnumerator SearchCosts(HexCell start)
        {
            var frontier = new List<HexCell>();
            SetDistance(start, 0);
            frontier.Add(start);
            while (frontier.Count > 0)
            {
                HexCell current = frontier[0];
                frontier.RemoveAt(0);
                settledCells.Add(current);
                for (HexDirection direction = HexDirection.NE; direction <= HexDirection.NW; direction++)
                {
                    HexCell neighbor = current.GetNeighbor(direction);
                    int moveCost = GetMoveCost(current, neighbor, direction);
                    if (moveCost < 0) continue;
                    int distance = current.Distance + moveCost;
                    if (distance >= neighbor.Distance) continue;

                    if (neighbor.Distance == int.MaxValue) frontier.Add(neighbor);
                    SetDistance(neighbor, distance);
                    frontier.Sort((a, b) => a.Distance.CompareTo(b.Distance));
                }
                yield return null;
            }
        }

        static int GetMoveCost(HexCell current, HexCell neighbor, HexDirection direction)
        {
            if (neighbor == null || neighbor.IsUnderwater) return -1;
            HexEdgeType edge = current.GetEdgeType(neighbor);
            if (edge == HexEdgeType.Cliff) return -1;
            if (current.HasRoadThroughEdge(direction)) return 1;
            if (current.Walled != neighbor.Walled) return -1;
            return (edge == HexEdgeType.Flat ? 5 : 10) +
                neighbor.UrbanLevel + neighbor.FarmLevel + neighbor.PlantLevel;
        }

        void SetDistance(HexCell cell, int distance)
        {
            cell.Distance = distance;
            Overlay?.SetDistance(cell);
        }
    }
}
