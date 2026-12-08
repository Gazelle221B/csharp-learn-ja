// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    public sealed class VoxelStencilCircle : VoxelStencil
    {
        float sqrRadius;

        public override void Initialize(int fillType, float radius)
        {
            base.Initialize(fillType, radius);
            sqrRadius = radius * radius;
        }

        public override void Apply(Voxel voxel)
        {
            float x = voxel.position.x - centerX;
            float y = voxel.position.y - centerY;
            if (x * x + y * y <= sqrRadius)
            {
                voxel.state = fillType;
            }
        }

        // The normal points from the higher state to the lower one. If the painted state is higher than the
        // voxel on the other side, that is away from the center; otherwise it points toward the center.
        public Vector2 ComputeNormal(float x, float y, Voxel other)
        {
            return fillType > other.state
                ? new Vector2(x - centerX, y - centerY).normalized
                : new Vector2(centerX - x, centerY - y).normalized;
        }

        protected override void FindHorizontalCrossing(Voxel xMin, Voxel xMax)
        {
            float y2 = xMin.position.y - centerY;
            y2 *= y2;
            if (y2 > sqrRadius)
            {
                ValidateHorizontalNormal(xMin, xMax);
                return;
            }
            float dx = Mathf.Sqrt(Mathf.Max(0f, sqrRadius - y2));
            if (xMin.state == fillType)
            {
                float x = centerX + dx;
                if (xMin.position.x <= x && xMax.position.x >= x)
                {
                    if (xMin.xEdge == float.MinValue || xMin.xEdge < x)
                    {
                        xMin.xEdge = x;
                        xMin.xNormal = ComputeNormal(x, xMin.position.y, xMax);
                        return;
                    }
                }
            }
            else if (xMax.state == fillType)
            {
                float x = centerX - dx;
                if (xMin.position.x <= x && xMax.position.x >= x)
                {
                    if (xMin.xEdge == float.MinValue || xMin.xEdge > x)
                    {
                        xMin.xEdge = x;
                        xMin.xNormal = ComputeNormal(x, xMin.position.y, xMin);
                        return;
                    }
                }
            }
            ValidateHorizontalNormal(xMin, xMax);
        }

        protected override void FindVerticalCrossing(Voxel yMin, Voxel yMax)
        {
            float x2 = yMin.position.x - centerX;
            x2 *= x2;
            if (x2 > sqrRadius)
            {
                ValidateVerticalNormal(yMin, yMax);
                return;
            }
            float dy = Mathf.Sqrt(Mathf.Max(0f, sqrRadius - x2));
            if (yMin.state == fillType)
            {
                float y = centerY + dy;
                if (yMin.position.y <= y && yMax.position.y >= y)
                {
                    if (yMin.yEdge == float.MinValue || yMin.yEdge < y)
                    {
                        yMin.yEdge = y;
                        yMin.yNormal = ComputeNormal(yMin.position.x, y, yMax);
                        return;
                    }
                }
            }
            else if (yMax.state == fillType)
            {
                float y = centerY - dy;
                if (yMin.position.y <= y && yMax.position.y >= y)
                {
                    if (yMin.yEdge == float.MinValue || yMin.yEdge > y)
                    {
                        yMin.yEdge = y;
                        yMin.yNormal = ComputeNormal(yMin.position.x, y, yMin);
                        return;
                    }
                }
            }
            ValidateVerticalNormal(yMin, yMax);
        }
    }
}
