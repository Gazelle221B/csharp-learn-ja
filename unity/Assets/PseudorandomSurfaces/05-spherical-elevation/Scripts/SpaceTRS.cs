using Unity.Mathematics;

namespace CSharpLearnJa.PseudorandomSurfaces.SphericalElevation
{
    [System.Serializable]
    public struct SpaceTRS
    {
        public float3 translation, rotation, scale;

        public float3x3 DerivativeMatrix
        {
            get
            {
                float3x4 m = Matrix;
                return math.transpose(new float3x3(m.c0, m.c1, m.c2));
            }
        }

        public float3x4 Matrix
        {
            get
            {
                float4x4 matrix = float4x4.TRS(
                    translation, quaternion.EulerZXY(math.radians(rotation)), scale);
                return new float3x4(matrix.c0.xyz, matrix.c1.xyz, matrix.c2.xyz, matrix.c3.xyz);
            }
        }
    }
}
