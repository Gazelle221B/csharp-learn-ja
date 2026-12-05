using Unity.Mathematics;

namespace CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives
{
    public static class MathExtensions
    {
        public static float4x3 TransformVectors(this float3x3 matrix, float4x3 p)
        {
            return new float4x3(
                matrix.c0.x * p.c0 + matrix.c1.x * p.c1 + matrix.c2.x * p.c2,
                matrix.c0.y * p.c0 + matrix.c1.y * p.c1 + matrix.c2.y * p.c2,
                matrix.c0.z * p.c0 + matrix.c1.z * p.c1 + matrix.c2.z * p.c2);
        }

        public static float4x3 TransformVectors(
            this float3x4 trs, float4x3 p, float w = 1f
        )
        {
            return new float4x3(
                trs.c0.x * p.c0 + trs.c1.x * p.c1 + trs.c2.x * p.c2 + trs.c3.x * w,
                trs.c0.y * p.c0 + trs.c1.y * p.c1 + trs.c2.y * p.c2 + trs.c3.y * w,
                trs.c0.z * p.c0 + trs.c1.z * p.c1 + trs.c2.z * p.c2 + trs.c3.z * w
            );
        }
    }
}
