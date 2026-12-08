// Adapted from Jasper Flick, Catlike Coding Marching Squares 2. Code license: MIT-0.
using System;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.SharingAndCrossing
{
    [Serializable]
    public sealed class Voxel
    {
        public bool state;
        public Vector2 position;
        public float xEdge, yEdge;

        public Vector2 XEdgePoint => new Vector2(xEdge, position.y);
        public Vector2 YEdgePoint => new Vector2(position.x, yEdge);

        public Voxel(int x, int y, float size)
        {
            position.x = (x + 0.5f) * size;
            position.y = (y + 0.5f) * size;
            xEdge = float.MinValue;
            yEdge = float.MinValue;
        }

        public Voxel()
        {
            xEdge = float.MinValue;
            yEdge = float.MinValue;
        }

        public void BecomeXDummyOf(Voxel voxel, float offset)
        {
            state = voxel.state;
            position = voxel.position;
            position.x += offset;
            xEdge = voxel.xEdge == float.MinValue ? float.MinValue : voxel.xEdge + offset;
            yEdge = voxel.yEdge;
        }

        public void BecomeYDummyOf(Voxel voxel, float offset)
        {
            state = voxel.state;
            position = voxel.position;
            position.y += offset;
            xEdge = voxel.xEdge;
            yEdge = voxel.yEdge == float.MinValue ? float.MinValue : voxel.yEdge + offset;
        }

        public void BecomeXYDummyOf(Voxel voxel, float offset)
        {
            state = voxel.state;
            position = voxel.position;
            position.x += offset;
            position.y += offset;
            xEdge = voxel.xEdge == float.MinValue ? float.MinValue : voxel.xEdge + offset;
            yEdge = voxel.yEdge == float.MinValue ? float.MinValue : voxel.yEdge + offset;
        }
    }
}
