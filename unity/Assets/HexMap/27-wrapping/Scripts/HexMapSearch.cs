using System;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexMapSearch : MonoBehaviour
    {
        static readonly Color StartColor = new(0.26f, 0.76f, 1f);
        static readonly Color GoalColor = new(1f, 0.38f, 0.30f);
        readonly List<HexCell> settledCells = new();
        readonly List<HexCell> path = new();
        readonly HexCellPriorityQueue frontier = new();
        HexGrid grid;
        HexUnit searchingUnit;
        public HexCell StartCell { get; private set; }
        public HexCell GoalCell { get; private set; }
        public bool GoalReached { get; private set; }
        public int MovementSpeed { get; private set; } = 24;
        public int SearchPhase { get; private set; }
        public IReadOnlyList<HexCell> SettledCells => settledCells;
        public IReadOnlyList<HexCell> GetPath() => path.AsReadOnly();
        internal void Initialize(HexGrid owner) => grid = owner;
        internal HexSearchOverlay Overlay { get; set; }

        public void SelectStart(HexCell start)
        {
            if (!IsOnMap(start) || start == StartCell) return;
            HexCell goal = GoalCell;
            if (goal != null && goal != start) { FindPath(start, goal, MovementSpeed); return; }
            Clear();
            StartCell = start;
            Overlay?.SetHighlight(start, StartColor);
        }

        public void FindPath(HexCell start, HexCell goal, HexUnit unit)
        {
            if (unit == null || unit.Grid != grid || unit.Location != start)
                throw new ArgumentException("Use the selected unit on this map.", nameof(unit));
            searchingUnit = unit;
            try { FindPath(start, goal, unit.Speed); }
            finally { searchingUnit = null; }
        }

        public void FindPath(HexCell start, HexCell goal, int speed = 24)
        {
            if (speed < 1) throw new ArgumentOutOfRangeException(nameof(speed));
            if (!IsOnMap(start) || !IsOnMap(goal)) return;
            Clear();
            MovementSpeed = speed;
            StartCell = start;
            GoalCell = goal;
            GoalReached = Search(start, goal, speed);
            if (GoalReached)
            {
                for (HexCell cell = goal; cell != null; cell = cell.PathFrom)
                {
                    path.Add(cell);
                    if (cell == start) break;
                }
                path.Reverse();
            }
            ShowPath();
        }

        public void Clear()
        {
            foreach (HexCell cell in path)
            {
                if (cell == null) continue;
                Overlay?.SetLabel(cell, null);
                Overlay?.SetHighlight(cell, Color.clear);
            }
            if (StartCell != null) Overlay?.SetHighlight(StartCell, Color.clear);
            if (GoalCell != null) Overlay?.SetHighlight(GoalCell, Color.clear);
            path.Clear();
            frontier.Clear();
            settledCells.Clear();
            StartCell = GoalCell = null;
            GoalReached = false;
        }

        void OnDisable() => Clear();
        bool IsOnMap(HexCell cell) => cell != null && grid.GetCell(cell.Coordinates) == cell;

        bool Search(HexCell start, HexCell goal, int speed)
        {
            // Two numbers distinguish this frontier from its completed cells.
            if (SearchPhase >= int.MaxValue - 2)
            {
                foreach (HexCell cell in grid.Cells) cell.SearchPhase = 0;
                SearchPhase = 0;
            }
            SearchPhase += 2;
            start.SearchPhase = SearchPhase;
            start.Distance = 0;
            start.PathFrom = null;
            start.SearchHeuristic = start.Coordinates.DistanceTo(goal.Coordinates, grid.WrapSize);
            frontier.Enqueue(start);
            while (frontier.Count > 0)
            {
                HexCell current = frontier.Dequeue();
                current.SearchPhase++;
                settledCells.Add(current);
                if (current == goal) { frontier.Clear(); return true; }
                int currentTurn = (current.Distance - 1) / speed;
                for (HexDirection direction = HexDirection.NE; direction <= HexDirection.NW; direction++)
                {
                    HexCell neighbor = current.GetNeighbor(direction);
                    if (neighbor == null || neighbor.SearchPhase > SearchPhase) continue;
                    int moveCost = searchingUnit != null ? searchingUnit.GetMoveCost(current, neighbor, direction) :
                        GetMoveCost(current, neighbor, direction);
                    if (moveCost < 0 || moveCost > speed) continue;
                    int distance = current.Distance + moveCost;
                    int turn = (distance - 1) / speed;
                    if (turn > currentTurn) distance = turn * speed + moveCost;
                    if (neighbor.SearchPhase < SearchPhase)
                    {
                        neighbor.SearchPhase = SearchPhase;
                        neighbor.Distance = distance;
                        neighbor.PathFrom = current;
                        neighbor.SearchHeuristic = neighbor.Coordinates.DistanceTo(goal.Coordinates, grid.WrapSize);
                        frontier.Enqueue(neighbor);
                    }
                    else if (distance < neighbor.Distance)
                    {
                        int oldPriority = neighbor.SearchPriority;
                        neighbor.Distance = distance;
                        neighbor.PathFrom = current;
                        frontier.Change(neighbor, oldPriority);
                    }
                }
            }
            return false;
        }

        void ShowPath()
        {
            foreach (HexCell cell in path)
            {
                if (cell == StartCell) continue;
                Overlay?.SetLabel(cell, ((cell.Distance - 1) / MovementSpeed).ToString());
                Overlay?.SetHighlight(cell, Color.white);
            }
            Overlay?.SetHighlight(StartCell, StartColor);
            Overlay?.SetHighlight(GoalCell, GoalColor);
        }

        static int GetMoveCost(HexCell current, HexCell neighbor, HexDirection direction)
        {
            if (!neighbor.IsExplored || neighbor.IsUnderwater || neighbor.Unit != null) return -1;
            HexEdgeType edge = current.GetEdgeType(neighbor);
            if (edge == HexEdgeType.Cliff) return -1;
            if (current.HasRoadThroughEdge(direction)) return 1;
            if (current.Walled != neighbor.Walled) return -1;
            return (edge == HexEdgeType.Flat ? 5 : 10) +
                neighbor.UrbanLevel + neighbor.FarmLevel + neighbor.PlantLevel;
        }
    }
}
