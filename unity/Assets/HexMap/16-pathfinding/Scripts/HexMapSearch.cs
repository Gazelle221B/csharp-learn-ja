using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.HexMap.Pathfinding
{
    public sealed class HexMapSearch : MonoBehaviour
    {
        static readonly Color StartColor = new(0.26f, 0.76f, 1f);
        static readonly Color GoalColor = new(1f, 0.38f, 0.30f);
        readonly List<HexCell> settledCells = new();
        readonly HexCellPriorityQueue frontier = new();
        HexGrid grid;
        Coroutine running;

        public HexCell StartCell { get; private set; }
        public HexCell GoalCell { get; private set; }
        public bool GoalReached { get; private set; }
        public bool IsSearching => running != null;
        public IReadOnlyList<HexCell> SettledCells => settledCells;

        internal void Initialize(HexGrid owner) => grid = owner;
        internal HexSearchOverlay Overlay { get; set; }

        public void SelectStart(HexCell start)
        {
            if (!IsOnMap(start) || start == GoalCell) return;
            if (GoalCell != null)
            {
                FindPath(start, GoalCell);
                return;
            }
            Clear();
            StartCell = start;
            Overlay?.SetHighlight(start, StartColor);
        }

        public void FindPath(HexCell start, HexCell goal, bool animate = true)
        {
            if (!IsOnMap(start) || !IsOnMap(goal)) return;
            Clear();
            StartCell = start;
            GoalCell = goal;
            Overlay?.SetHighlight(start, StartColor);
            if (goal != start) Overlay?.SetHighlight(goal, GoalColor);

            SetDistance(start, 0);
            start.SearchHeuristic = start.Coordinates.DistanceTo(goal.Coordinates);
            frontier.Enqueue(start);
            IEnumerator steps = Search(goal);
            if (animate) running = StartCoroutine(Animate(steps));
            else while (steps.MoveNext()) { }
        }

        public void Clear()
        {
            if (running != null)
            {
                StopCoroutine(running);
                running = null;
            }
            frontier.Clear();
            settledCells.Clear();
            StartCell = GoalCell = null;
            GoalReached = false;
            if (grid.Cells == null) return;
            foreach (HexCell cell in grid.Cells)
            {
                if (cell.Distance != int.MaxValue) SetDistance(cell, int.MaxValue);
                cell.PathFrom = null;
                cell.SearchHeuristic = 0;
                Overlay?.SetHighlight(cell, Color.clear);
            }
        }

        void OnDisable() => Clear();

        bool IsOnMap(HexCell cell) => cell != null && grid.GetCell(cell.Coordinates) == cell;

        IEnumerator Animate(IEnumerator steps)
        {
            var delay = new WaitForSecondsRealtime(1f / 60f);
            yield return delay;
            while (steps.MoveNext()) yield return delay;
            running = null;
        }

        IEnumerator Search(HexCell goal)
        {
            while (frontier.Count > 0)
            {
                HexCell current = frontier.Dequeue();
                settledCells.Add(current);
                if (current == goal)
                {
                    for (HexCell cell = goal.PathFrom; cell != null && cell != StartCell; cell = cell.PathFrom)
                        Overlay?.SetHighlight(cell, Color.white);
                    GoalReached = true;
                    frontier.Clear();
                    yield break;
                }

                for (HexDirection direction = HexDirection.NE; direction <= HexDirection.NW; direction++)
                {
                    HexCell neighbor = current.GetNeighbor(direction);
                    int moveCost = GetMoveCost(current, neighbor, direction);
                    if (moveCost < 0) continue;
                    int distance = current.Distance + moveCost;
                    if (distance >= neighbor.Distance) continue;

                    bool firstVisit = neighbor.Distance == int.MaxValue;
                    int oldPriority = firstVisit ? 0 : neighbor.SearchPriority;
                    SetDistance(neighbor, distance);
                    neighbor.PathFrom = current;
                    if (firstVisit)
                    {
                        neighbor.SearchHeuristic = neighbor.Coordinates.DistanceTo(goal.Coordinates);
                        frontier.Enqueue(neighbor);
                    }
                    else frontier.Change(neighbor, oldPriority);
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
