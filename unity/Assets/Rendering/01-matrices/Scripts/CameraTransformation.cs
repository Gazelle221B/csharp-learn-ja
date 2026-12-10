// Adapted from Jasper Flick, Catlike Coding Rendering 1. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.Matrices
{
    public sealed class CameraTransformation : Transformation
    {
        // 原点から投影面までの距離。大きいほど拡大して写ります。
        public float focalLength = 1f;
        public bool perspective = true;

        public override Matrix4x4 Matrix
        {
            get
            {
                Matrix4x4 matrix = Matrix4x4.identity;
                if (perspective)
                {
                    // 4 行目を (0, 0, 1, 0) にすると w = z になり、最後の割り算で x と y が z 分の 1 になります。
                    matrix.SetRow(0, new Vector4(focalLength, 0f, 0f, 0f));
                    matrix.SetRow(1, new Vector4(0f, focalLength, 0f, 0f));
                    matrix.SetRow(2, new Vector4(0f, 0f, 0f, 0f));
                    matrix.SetRow(3, new Vector4(0f, 0f, 1f, 0f));
                }
                else
                {
                    // 正射影は奥行き z を捨てるだけです。w は 1 のままです。
                    matrix.SetRow(2, new Vector4(0f, 0f, 0f, 0f));
                }
                return matrix;
            }
        }
    }
}
