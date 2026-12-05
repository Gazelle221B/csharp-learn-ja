// Adapted from Catlike Coding by Jasper Flick. Code licensed under MIT-0.
// https://catlikecoding.com/unity/tutorials/pseudorandom-surfaces/surface-elevation/
using Unity.Mathematics;

namespace CSharpLearnJa.PseudorandomSurfaces.SurfaceElevation
{
    public static partial class Noise
    {
        public interface IVoronoiFunction
        {
            float4 Evaluate(float4x2 distances);
        }

        public struct F1 : IVoronoiFunction
        {
            public float4 Evaluate(float4x2 distances) => distances.c0;
        }

        public struct F2 : IVoronoiFunction
        {
            public float4 Evaluate(float4x2 distances) => distances.c1;
        }

        public struct F2MinusF1 : IVoronoiFunction
        {
            public float4 Evaluate(float4x2 distances) => distances.c1 - distances.c0;
        }
    }
}
