// Adapted from Jasper Flick, Catlike Coding Rendering 1. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.Matrices
{
    public sealed class RotationTransformation : Transformation
    {
        // 各軸の回転角（度）。点には Z → Y → X の順に回転がかかります。
        public Vector3 rotation;

        public override Matrix4x4 Matrix
        {
            get
            {
                // Mathf.Sin と Mathf.Cos はラジアンを受け取るので、度から直します。
                float radX = rotation.x * Mathf.Deg2Rad;
                float radY = rotation.y * Mathf.Deg2Rad;
                float radZ = rotation.z * Mathf.Deg2Rad;
                float sinX = Mathf.Sin(radX), cosX = Mathf.Cos(radX);
                float sinY = Mathf.Sin(radY), cosY = Mathf.Cos(radY);
                float sinZ = Mathf.Sin(radZ), cosZ = Mathf.Cos(radZ);

                // R_x * R_y * R_z を手で掛けた結果です。列は回転後の X・Y・Z 軸の向きを表します。
                Matrix4x4 matrix = Matrix4x4.identity;
                matrix.SetColumn(0, new Vector4(
                    cosY * cosZ,
                    cosX * sinZ + sinX * sinY * cosZ,
                    sinX * sinZ - cosX * sinY * cosZ,
                    0f));
                matrix.SetColumn(1, new Vector4(
                    -cosY * sinZ,
                    cosX * cosZ - sinX * sinY * sinZ,
                    sinX * cosZ + cosX * sinY * sinZ,
                    0f));
                matrix.SetColumn(2, new Vector4(
                    sinY,
                    -sinX * cosY,
                    cosX * cosY,
                    0f));
                return matrix;
            }
        }
    }
}
