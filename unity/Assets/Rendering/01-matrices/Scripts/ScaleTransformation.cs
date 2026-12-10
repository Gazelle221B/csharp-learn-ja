// Adapted from Jasper Flick, Catlike Coding Rendering 1. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.Matrices
{
    public sealed class ScaleTransformation : Transformation
    {
        public Vector3 scale = Vector3.one;

        public override Matrix4x4 Matrix
        {
            get
            {
                // 対角線に倍率を並べると、各成分がそれぞれの倍率だけ伸び縮みします。
                Matrix4x4 matrix = Matrix4x4.identity;
                matrix.m00 = scale.x;
                matrix.m11 = scale.y;
                matrix.m22 = scale.z;
                return matrix;
            }
        }
    }
}
