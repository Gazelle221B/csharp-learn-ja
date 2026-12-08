// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    // The four corners of the cell that is being triangulated, plus the math that finds its feature points.
    //   C --CD-- D
    //   |        |
    //   AC      BD
    //   |        |
    //   A --AB-- B
    public sealed class VoxelCell
    {
        public int i;
        public Voxel a, b, c, d;
        public float sharpFeatureLimit, parallelLimit;

        // Edge crossings. If no exact crossing was recorded (float.MinValue) the edge midpoint is used.
        public Vector2 AB => EdgePointX(a, b);
        public Vector2 CD => EdgePointX(c, d);
        public Vector2 AC => EdgePointY(a, c);
        public Vector2 BD => EdgePointY(b, d);

        public static Vector2 EdgePointX(Voxel xMin, Voxel xMax) =>
            xMin.xEdge != float.MinValue
                ? xMin.XEdgePoint
                : new Vector2((xMin.position.x + xMax.position.x) * 0.5f, xMin.position.y);

        public static Vector2 EdgePointY(Voxel yMin, Voxel yMax) =>
            yMin.yEdge != float.MinValue
                ? yMin.YEdgePoint
                : new Vector2(yMin.position.x, (yMin.position.y + yMax.position.y) * 0.5f);

        // A corner is sharp when the angle between the two edge normals is large enough
        // (dot(n1, -n2) >= cos(maxFeatureAngle)), but never when the edges are (almost) parallel.
        public bool IsSharpFeature(Vector2 n1, Vector2 n2)
        {
            if (n1.sqrMagnitude < 1e-6f || n2.sqrMagnitude < 1e-6f)
            {
                return false;
            }
            float dot = Vector2.Dot(n1, -n2);
            return dot >= sharpFeatureLimit && dot > -0.9999f && dot < 0.9999f;
        }

        // Two outlines run (almost) side by side: a thin band that must not be pinched in two.
        public bool IsParallel(Vector2 n1, Vector2 n2, bool flip)
        {
            // A zero normal has no direction, so it can never run side by side with another outline.
            if (n1.sqrMagnitude < 1e-6f || n2.sqrMagnitude < 1e-6f) return false;
            return Vector2.Dot(n1, flip ? -n2 : n2) > parallelLimit;
        }

        // Intersects the tangent line through p1 (perpendicular to n1) with the one through p2.
        public static Vector2 GetIntersection(Vector2 p1, Vector2 n1, Vector2 p2, Vector2 n2)
        {
            Vector2 d2 = new Vector2(n2.y, -n2.x);
            float denominator = Vector2.Dot(n1, d2);
            if (Mathf.Abs(denominator) < 1e-6f)
            {
                return (p1 + p2) * 0.5f;
            }
            float u2 = -Vector2.Dot(n1, p2 - p1) / denominator;
            return p2 + d2 * u2;
        }

        // Positive determinant: left of the line start -> end. Negative: right ("below") of it.
        public static bool IsBelowLine(Vector2 p, Vector2 start, Vector2 end)
        {
            float determinant = (end.x - start.x) * (p.y - start.y) - (end.y - start.y) * (p.x - start.x);
            return determinant < 0f;
        }

        // Strictly inside the cell. One feature point is shared by the polygons on both sides of an
        // outline, so it is not clamped onto the border: a point outside the cell simply does not exist.
        public bool IsInsideCell(Vector2 point)
        {
            return point.x > a.position.x && point.y > a.position.y &&
                   point.x < d.position.x && point.y < d.position.y;
        }

        // Which side of a diagonal a point lies on: the triangle of three corners that contains it.
        public bool IsInsideABD(Vector2 point) => IsBelowLine(point, a.position, d.position);
        public bool IsInsideACD(Vector2 point) => IsBelowLine(point, d.position, a.position);
        public bool IsInsideABC(Vector2 point) => IsBelowLine(point, c.position, b.position);
        public bool IsInsideBCD(Vector2 point) => IsBelowLine(point, b.position, c.position);

        FeaturePoint GetSharpFeature(Vector2 p1, Vector2 n1, Vector2 p2, Vector2 n2)
        {
            FeaturePoint point;
            if (IsSharpFeature(n1, n2))
            {
                point.position = GetIntersection(p1, n1, p2, n2);
                point.exists = IsInsideCell(point.position);
            }
            else
            {
                point.position = Vector2.zero;
                point.exists = false;
            }
            return point;
        }

        // ---- Two states: both normals already point the same way (from the higher to the lower state) ----

        public FeaturePoint FeatureSW => GetSharpFeature(AB, a.xNormal, AC, a.yNormal);
        public FeaturePoint FeatureSE => GetSharpFeature(AB, a.xNormal, BD, b.yNormal);
        public FeaturePoint FeatureNW => GetSharpFeature(AC, a.yNormal, CD, c.xNormal);
        public FeaturePoint FeatureNE => GetSharpFeature(CD, c.xNormal, BD, b.yNormal);
        public FeaturePoint FeatureNS => GetSharpFeature(AB, a.xNormal, CD, c.xNormal);
        public FeaturePoint FeatureEW => GetSharpFeature(AC, a.yNormal, BD, b.yNormal);

        // ---- Three or four states ----------------------------------------------------------------------
        // Each normal points from the higher to the lower state of ITS edge. Seen from the shared corner (or
        // from the same side for NS / EW), the second normal is flipped when that order differs from the
        // first edge, so both normals describe the outline in the same direction.

        // Corner A: edges A-B and A-C.
        public FeaturePoint CheckedFeatureSW
        {
            get
            {
                Vector2 n2 = (a.state < b.state) == (a.state < c.state) ? a.yNormal : -a.yNormal;
                return GetSharpFeature(AB, a.xNormal, AC, n2);
            }
        }

        // Corner B: edges B-A (a.xNormal) and B-D (b.yNormal). The second edge is B-D, so b is compared
        // with d here (Catlike's text compares b with c, which is not an edge of corner B).
        public FeaturePoint CheckedFeatureSE
        {
            get
            {
                Vector2 n2 = (b.state < a.state) == (b.state < d.state) ? b.yNormal : -b.yNormal;
                return GetSharpFeature(AB, a.xNormal, BD, n2);
            }
        }

        // Corner C: edges C-A (a.yNormal) and C-D (c.xNormal).
        public FeaturePoint CheckedFeatureNW
        {
            get
            {
                Vector2 n2 = (c.state < a.state) == (c.state < d.state) ? c.xNormal : -c.xNormal;
                return GetSharpFeature(AC, a.yNormal, CD, n2);
            }
        }

        // Corner D: edges D-C (c.xNormal) and D-B (b.yNormal).
        public FeaturePoint CheckedFeatureNE
        {
            get
            {
                Vector2 n2 = (d.state < c.state) == (d.state < b.state) ? b.yNormal : -b.yNormal;
                return GetSharpFeature(CD, c.xNormal, BD, n2);
            }
        }

        // Bottom and top edge, both seen from the left side (A and C).
        public FeaturePoint CheckedFeatureNS
        {
            get
            {
                Vector2 n2 = (a.state < b.state) == (c.state < d.state) ? c.xNormal : -c.xNormal;
                return GetSharpFeature(AB, a.xNormal, CD, n2);
            }
        }

        // Left and right edge, both seen from the bottom side (A and B).
        public FeaturePoint CheckedFeatureEW
        {
            get
            {
                Vector2 n2 = (a.state < c.state) == (b.state < d.state) ? b.yNormal : -b.yNormal;
                return GetSharpFeature(AC, a.yNormal, BD, n2);
            }
        }

        // Three crossings meet in one point. Average the sharp features that exist; without any, use the
        // centroid of the three crossings, which always lies inside the cell.
        public FeaturePoint FeatureNEW => Junction(
            FeaturePoint.Average(CheckedFeatureEW, CheckedFeatureNE, CheckedFeatureNW), AC, BD, CD);

        public FeaturePoint FeatureNSE => Junction(
            FeaturePoint.Average(CheckedFeatureNS, CheckedFeatureSE, CheckedFeatureNE), AB, BD, CD);

        public FeaturePoint FeatureNSW => Junction(
            FeaturePoint.Average(CheckedFeatureNS, CheckedFeatureNW, CheckedFeatureSW), AB, AC, CD);

        public FeaturePoint FeatureSEW => Junction(
            FeaturePoint.Average(CheckedFeatureEW, CheckedFeatureSE, CheckedFeatureSW), AB, AC, BD);

        static FeaturePoint Junction(FeaturePoint f, Vector2 e1, Vector2 e2, Vector2 e3)
        {
            if (!f.exists)
            {
                f.position = (e1 + e2 + e3) / 3f;
                f.exists = true;
            }
            return f;
        }

        // The center of all four crossings: the fallback meeting point of four joined corners.
        public Vector2 AverageNESW => (AB + AC + BD + CD) * 0.25f;

        // ---- Diagonal connections ------------------------------------------------------------------------

        // A and D share a state and their outlines cross (or run parallel): one band from A to D.
        public bool HasConnectionAD(FeaturePoint fA, FeaturePoint fD)
        {
            bool flipA = (a.state < b.state) == (a.state < c.state);
            bool flipD = (d.state < c.state) == (d.state < b.state);
            if (IsParallel(a.xNormal, a.yNormal, flipA) || IsParallel(c.xNormal, b.yNormal, flipD))
            {
                return true;
            }
            if (fA.exists)
            {
                if (fD.exists)
                {
                    if (IsBelowLine(fA.position, BD, fD.position))
                    {
                        if (IsBelowLine(fA.position, fD.position, CD) ||
                            IsBelowLine(fD.position, fA.position, AB))
                        {
                            return true;
                        }
                    }
                    else if (IsBelowLine(fA.position, fD.position, CD) &&
                             IsBelowLine(fD.position, AC, fA.position))
                    {
                        return true;
                    }
                    return false;
                }
                return IsBelowLine(fA.position, BD, CD);
            }
            return fD.exists && IsBelowLine(fD.position, AC, AB);
        }

        // B and C share a state and their outlines cross (or run parallel): one band from B to C.
        public bool HasConnectionBC(FeaturePoint fB, FeaturePoint fC)
        {
            bool flipB = (b.state < a.state) == (b.state < d.state);
            bool flipC = (c.state < a.state) == (c.state < d.state);
            if (IsParallel(a.xNormal, b.yNormal, flipB) || IsParallel(c.xNormal, a.yNormal, flipC))
            {
                return true;
            }
            if (fB.exists)
            {
                if (fC.exists)
                {
                    if (IsBelowLine(fC.position, AB, fB.position))
                    {
                        if (IsBelowLine(fC.position, fB.position, BD) ||
                            IsBelowLine(fB.position, fC.position, AC))
                        {
                            return true;
                        }
                    }
                    else if (IsBelowLine(fC.position, fB.position, BD) &&
                             IsBelowLine(fB.position, CD, fC.position))
                    {
                        return true;
                    }
                    return false;
                }
                return IsBelowLine(fB.position, CD, AC);
            }
            return fC.exists && IsBelowLine(fC.position, AB, BD);
        }
    }
}
