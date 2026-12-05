using UnityEngine;

namespace CSharpLearn.Prototypes.Runner2
{
    public sealed class SkylineGenerator : MonoBehaviour
    {
        public SkylineObject[] Prefabs;
        public SkylineObject GapPrefab;
        public FloatRange Altitude, GapLength, SequenceLength;
        public float Distance, MaxYDifference;
        public bool SingleSequenceStart;
        SkylineObject leftmost, rightmost;
        Vector3 endPosition;
        float sequenceEndX;
        public SkylineObject Leftmost => leftmost;

        SkylineObject GetInstance() => Prefabs[Random.Range(0, Prefabs.Length)].GetInstance(transform);

        public SkylineObject StartNewGame(TrackingCamera view)
        {
            while (leftmost) leftmost = leftmost.Recycle();
            FloatRange visible = view.VisibleX(Distance).GrowExtents(10f);
            endPosition = new Vector3(visible.min, Altitude.RandomValue, Distance);
            sequenceEndX = SingleSequenceStart ? visible.max : endPosition.x + SequenceLength.RandomValue;
            leftmost = rightmost = GetInstance();
            endPosition = rightmost.PlaceAfter(endPosition);
            FillView(view);
            return leftmost;
        }

        public void FillView(TrackingCamera view, float extraGap = 0f, float extraSequence = 0f)
        {
            FloatRange visible = view.VisibleX(Distance).GrowExtents(10f);
            while (leftmost != rightmost && leftmost.MaxX < visible.min) leftmost = leftmost.Recycle();
            while (endPosition.x < visible.max)
            {
                if (endPosition.x > sequenceEndX)
                {
                    float gap = GapLength.RandomValue + extraGap;
                    if (GapPrefab)
                    {
                        rightmost = rightmost.Next = GapPrefab.GetInstance(transform);
                        rightmost.FillGap(endPosition, gap);
                    }
                    endPosition.x += gap;
                    FloatRange next = MaxYDifference > 0f
                        ? new FloatRange(Mathf.Max(Altitude.min, endPosition.y - MaxYDifference),
                            Mathf.Min(Altitude.max, endPosition.y + MaxYDifference)) : Altitude;
                    endPosition.y = next.RandomValue;
                    sequenceEndX = endPosition.x + SequenceLength.RandomValue + extraSequence;
                }
                rightmost = rightmost.Next = GetInstance();
                endPosition = rightmost.PlaceAfter(endPosition);
            }
        }
    }
}
