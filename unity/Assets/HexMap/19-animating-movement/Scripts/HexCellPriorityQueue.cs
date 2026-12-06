using System;
using System.Collections.Generic;

namespace CSharpLearn.HexMap.AnimatingMovement
{
    public sealed class HexCellPriorityQueue
    {
        readonly List<HexCell> buckets = new();
        int minimum = int.MaxValue;

        public int Count { get; private set; }

        public void Enqueue(HexCell cell)
        {
            int priority = cell.SearchPriority;
            while (buckets.Count <= priority) buckets.Add(null);
            cell.NextWithSamePriority = buckets[priority];
            buckets[priority] = cell;
            minimum = Math.Min(minimum, priority);
            Count++;
        }

        public HexCell Dequeue()
        {
            if (Count == 0) return null;
            while (buckets[minimum] == null) minimum++;
            HexCell cell = buckets[minimum];
            buckets[minimum] = cell.NextWithSamePriority;
            cell.NextWithSamePriority = null;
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
                current = current.NextWithSamePriority;
            }
            if (current == null) throw new InvalidOperationException("The cell is absent from its old bucket.");

            if (previous == null) buckets[oldPriority] = cell.NextWithSamePriority;
            else previous.NextWithSamePriority = cell.NextWithSamePriority;
            Count--;
            Enqueue(cell);
        }

        public void Clear()
        {
            foreach (HexCell head in buckets)
            {
                for (HexCell cell = head; cell != null;)
                {
                    HexCell next = cell.NextWithSamePriority;
                    cell.NextWithSamePriority = null;
                    cell = next;
                }
            }
            buckets.Clear();
            Count = 0;
            minimum = int.MaxValue;
        }
    }
}
