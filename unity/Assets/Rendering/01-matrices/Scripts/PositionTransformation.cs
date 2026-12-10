// Adapted from Jasper Flick, Catlike Coding Rendering 1. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.Matrices
{
    public sealed class PositionTransformation : Transformation
    {
        public Vector3 position;

        public override Matrix4x4 Matrix
        {
            get
            {
                // 4 列目（番号 3）に置いた値は、点の w = 1 と掛かって足し算になります。
                Matrix4x4 matrix = Matrix4x4.identity;
                matrix.SetColumn(3, new Vector4(position.x, position.y, position.z, 1f));
                return matrix;
            }
        }
    }
}
