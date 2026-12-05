// Adapted from Catlike Coding by Jasper Flick. Code licensed under MIT-0.
// https://catlikecoding.com/unity/tutorials/pseudorandom-surfaces/voronoi-derivatives/
using Unity.Mathematics;

namespace CSharpLearnJa.PseudorandomSurfaces.SphericalElevation
{
    public static partial class Noise {

        public interface IVoronoiFunction {
            Sample4 Evaluate (VoronoiData data);
        }

        public struct F1 : IVoronoiFunction {

            public Sample4 Evaluate (VoronoiData data) => data.a;
        }

        public struct F2 : IVoronoiFunction {

            public Sample4 Evaluate (VoronoiData data) => data.b;
        }

        public struct F2MinusF1 : IVoronoiFunction {

            public Sample4 Evaluate (VoronoiData data) => data.b - data.a;
        }
    }
}
