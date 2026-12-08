// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    // An optional extra vertex inside a cell: a sharp corner, or the meeting point of three or four colors.
    public struct FeaturePoint
    {
        public Vector2 position;
        public bool exists;

        // Averages only the points that exist. If none exists, the result does not exist either.
        public static FeaturePoint Average(FeaturePoint a, FeaturePoint b, FeaturePoint c)
        {
            FeaturePoint average;
            average.position = Vector2.zero;
            float features = 0f;
            if (a.exists) { average.position += a.position; features += 1f; }
            if (b.exists) { average.position += b.position; features += 1f; }
            if (c.exists) { average.position += c.position; features += 1f; }
            average.exists = features > 0f;
            if (average.exists) average.position /= features;
            return average;
        }

        public static FeaturePoint Average(FeaturePoint a, FeaturePoint b, FeaturePoint c, FeaturePoint d)
        {
            FeaturePoint average;
            average.position = Vector2.zero;
            float features = 0f;
            if (a.exists) { average.position += a.position; features += 1f; }
            if (b.exists) { average.position += b.position; features += 1f; }
            if (c.exists) { average.position += c.position; features += 1f; }
            if (d.exists) { average.position += d.position; features += 1f; }
            average.exists = features > 0f;
            if (average.exists) average.position /= features;
            return average;
        }
    }
}
