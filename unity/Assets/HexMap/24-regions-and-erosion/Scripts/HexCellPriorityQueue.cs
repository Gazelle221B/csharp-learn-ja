using System;
using System.Collections.Generic;

namespace CSharpLearn.HexMap.RegionsAndErosion
{
    public sealed class HexCellPriorityQueue
    {
        readonly List<HexCell> buckets = new();
        int minimum = int.MaxValue;
        readonly bool visibilitySearch;
        public HexCellPriorityQueue(bool visibilitySearch = false) => this.visibilitySearch = visibilitySearch;
        int Priority(HexCell cell) => visibilitySearch ? cell.VisionDistance : cell.SearchPriority;
        HexCell Next(HexCell cell) => visibilitySearch ? cell.NextWithSameVisionDistance : cell.NextWithSamePriority;
        void SetNext(HexCell cell, HexCell next)
        {
            if (visibilitySearch) cell.NextWithSameVisionDistance = next;
            else cell.NextWithSamePriority = next;
        }

        public int Count { get; private set; }

        public void Enqueue(HexCell cell)
        {
            int priority = Priority(cell);
            while (buckets.Count <= priority) buckets.Add(null);
            SetNext(cell, buckets[priority]);
            buckets[priority] = cell;
            minimum = Math.Min(minimum, priority);
            Count++;
        }

        public HexCell Dequeue()
        {
            if (Count == 0) return null;
            while (buckets[minimum] == null) minimum++;
            HexCell cell = buckets[minimum];
            buckets[minimum] = Next(cell);
            SetNext(cell, null);
            Count--;
            return cell;
        }

        public void Change(HexCell cell, int oldPriority)
        {
            HexCell previous = null;
            HexCell current = buckets[oldPriority];
            while (current != null && current != cell)
            {
                previous = current;
                current = Next(current);
            }
            if (current == null) throw new InvalidOperationException("The cell is absent from its old bucket.");

            if (previous == null) buckets[oldPriority] = Next(cell);
            else SetNext(previous, Next(cell));
            Count--;
            Enqueue(cell);
        }

        public void Clear()
        {
            foreach (HexCell head in buckets)
            {
                for (HexCell cell = head; cell != null;)
                {
                    HexCell next = Next(cell);
                    SetNext(cell, null);
                    cell = next;
                }
            }
            buckets.Clear();
            Count = 0;
            minimum = int.MaxValue;
        }
    }
}
