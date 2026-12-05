// Adapted from Catlike Coding by Jasper Flick. Code licensed under MIT-0.
// https://catlikecoding.com/unity/tutorials/pseudorandom-surfaces/surface-elevation/
using Unity.Mathematics;

using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomSurfaces.SurfaceElevation
{
    public static partial class Noise
    {
        public static float4x2 UpdateVoronoiMinima(float4x2 minima, float4 distances)
        {
            bool4 newMinimum = distances < minima.c0;
            minima.c1 = select(select(minima.c1, distances, distances < minima.c1),
                minima.c0, newMinimum);
            minima.c0 = select(minima.c0, distances, newMinimum);
            return minima;
        }

        public struct Voronoi1D<L, D, F> : INoise
            where L : struct, ILattice
            where D : struct, IVoronoiDistance
            where F : struct, IVoronoiFunction
        {
            public float4 GetNoise4(float4x3 positions, SmallXXHash4 hash, int frequency)
            {
                L lattice = default;
                D distance = default;
                LatticeSpan4 x = lattice.GetLatticeSpan4(positions.c0, frequency);
                float4x2 minima = new float4x2(2f);
                for (int u = -1; u <= 1; u++)
                {
                    SmallXXHash4 h = hash.Eat(lattice.ValidateSingleStep(x.p0 + u, frequency));
                    minima = UpdateVoronoiMinima(minima,
                        distance.GetDistance(h.Floats01A + u - x.g0));
                }
                return default(F).Evaluate(distance.Finalize1D(minima));
            }
        }

        public struct Voronoi2D<L, D, F> : INoise
            where L : struct, ILattice
            where D : struct, IVoronoiDistance
            where F : struct, IVoronoiFunction
        {
            public float4 GetNoise4(float4x3 positions, SmallXXHash4 hash, int frequency)
            {
                L lattice = default;
                D distance = default;
                LatticeSpan4 x = lattice.GetLatticeSpan4(positions.c0, frequency);
                LatticeSpan4 z = lattice.GetLatticeSpan4(positions.c2, frequency);
                float4x2 minima = new float4x2(2f);
                for (int u = -1; u <= 1; u++)
                {
                    SmallXXHash4 hx = hash.Eat(lattice.ValidateSingleStep(x.p0 + u, frequency));
                    float4 xOffset = u - x.g0;
                    for (int v = -1; v <= 1; v++)
                    {
                        SmallXXHash4 h = hx.Eat(lattice.ValidateSingleStep(z.p0 + v, frequency));
                        float4 zOffset = v - z.g0;
                        minima = UpdateVoronoiMinima(minima, distance.GetDistance(
                            h.Floats01A + xOffset, h.Floats01B + zOffset));
                        minima = UpdateVoronoiMinima(minima, distance.GetDistance(
                            h.Floats01C + xOffset, h.Floats01D + zOffset));
                    }
                }
                return default(F).Evaluate(distance.Finalize2D(minima));
            }
        }

        public struct Voronoi3D<L, D, F> : INoise
            where L : struct, ILattice
            where D : struct, IVoronoiDistance
            where F : struct, IVoronoiFunction
        {
            public float4 GetNoise4(float4x3 positions, SmallXXHash4 hash, int frequency)
            {
                L lattice = default;
                D distance = default;
                LatticeSpan4 x = lattice.GetLatticeSpan4(positions.c0, frequency);
                LatticeSpan4 y = lattice.GetLatticeSpan4(positions.c1, frequency);
                LatticeSpan4 z = lattice.GetLatticeSpan4(positions.c2, frequency);
                float4x2 minima = new float4x2(2f);
                for (int u = -1; u <= 1; u++)
                {
                    SmallXXHash4 hx = hash.Eat(lattice.ValidateSingleStep(x.p0 + u, frequency));
                    float4 xOffset = u - x.g0;
                    for (int v = -1; v <= 1; v++)
                    {
                        SmallXXHash4 hy = hx.Eat(lattice.ValidateSingleStep(y.p0 + v, frequency));
                        float4 yOffset = v - y.g0;
                        for (int w = -1; w <= 1; w++)
                        {
                            SmallXXHash4 h = hy.Eat(lattice.ValidateSingleStep(z.p0 + w, frequency));
                            float4 zOffset = w - z.g0;
                            minima = UpdateVoronoiMinima(minima, distance.GetDistance(
                                h.GetBitsAsFloats01(5, 0) + xOffset,
                                h.GetBitsAsFloats01(5, 5) + yOffset,
                                h.GetBitsAsFloats01(5, 10) + zOffset));
                            minima = UpdateVoronoiMinima(minima, distance.GetDistance(
                                h.GetBitsAsFloats01(5, 15) + xOffset,
                                h.GetBitsAsFloats01(5, 20) + yOffset,
                                h.GetBitsAsFloats01(5, 25) + zOffset));
                        }
                    }
                }
                return default(F).Evaluate(distance.Finalize3D(minima));
            }
        }
    }
}
