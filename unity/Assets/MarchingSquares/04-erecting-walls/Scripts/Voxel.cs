// Adapted from Jasper Flick, Catlike Coding Marching Squares 4. Code license: MIT-0.
using System;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.ErectingWalls
{
    [Serializable]
    public sealed class Voxel
    {
        public bool state;
        public Vector2 position;
        public float xEdge, yEdge;
        // Hermite data: the outward normal of the filled area at each edge crossing.
        public Vector2 xNormal, yNormal;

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
            xNormal = voxel.xNormal;
            yNormal = voxel.yNormal;
        }

        public void BecomeYDummyOf(Voxel voxel, float offset)
        {
            state = voxel.state;
            position = voxel.position;
            position.y += offset;
            xEdge = voxel.xEdge;
            yEdge = voxel.yEdge == float.MinValue ? float.MinValue : voxel.yEdge + offset;
            xNormal = voxel.xNormal;
            yNormal = voxel.yNormal;
        }

        public void BecomeXYDummyOf(Voxel voxel, float offset)
        {
            state = voxel.state;
            position = voxel.position;
            position.x += offset;
            position.y += offset;
            xEdge = voxel.xEdge == float.MinValue ? float.MinValue : voxel.xEdge + offset;
            yEdge = voxel.yEdge == float.MinValue ? float.MinValue : voxel.yEdge + offset;
            xNormal = voxel.xNormal;
            yNormal = voxel.yNormal;
        }
    }
}
