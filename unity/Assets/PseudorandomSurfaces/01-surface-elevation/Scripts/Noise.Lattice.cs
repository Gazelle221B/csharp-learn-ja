// Adapted from Catlike Coding by Jasper Flick. Code licensed under MIT-0.
// https://catlikecoding.com/unity/tutorials/pseudorandom-surfaces/surface-elevation/
using Unity.Mathematics;

using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomSurfaces.SurfaceElevation
{
    public static partial class Noise
    {
        public struct LatticeSpan4
        {
            public int4 p0, p1;
            public float4 g0, g1, t;
        }

        public static float4 Fade(float4 t)
        {
            return t * t * t * (t * (t * 6f - 15f) + 10f);
        }

        public interface ILattice
        {
            LatticeSpan4 GetLatticeSpan4(float4 coordinates, int frequency);
            int4 ValidateSingleStep(int4 points, int frequency);
        }

        public struct LatticeNormal : ILattice
        {
            public int4 ValidateSingleStep(int4 points, int frequency) => points;

            public LatticeSpan4 GetLatticeSpan4(float4 coordinates, int frequency)
            {
                coordinates *= frequency;
                float4 points = floor(coordinates);
                float4 g0 = coordinates - points;
                return new LatticeSpan4
                {
                    p0 = (int4)points,
                    p1 = (int4)points + 1,
                    g0 = g0,
                    g1 = g0 - 1f,
                    t = Fade(g0)
                };
            }
        }

        public struct LatticeTiling : ILattice
        {
            public int4 ValidateSingleStep(int4 points, int frequency) =>
                select(select(points, 0, points == frequency), frequency - 1, points == -1);

            public LatticeSpan4 GetLatticeSpan4(float4 coordinates, int frequency)
            {
                coordinates *= frequency;
                float4 points = floor(coordinates);
                LatticeSpan4 span;
                span.p0 = (int4)points;
                // 距離は折り返す前の角から測る。
                span.g0 = coordinates - points;
                span.g1 = span.g0 - 1f;
                span.p0 -= (int4)ceil(points / frequency) * frequency;
                span.p0 = select(span.p0, span.p0 + frequency, span.p0 < 0);
                span.p1 = span.p0 + 1;
                span.p1 = select(span.p1, 0, span.p1 == frequency);
                span.t = Fade(span.g0);
                return span;
            }
        }

        public struct Lattice1D<L, G> : INoise
            where L : struct, ILattice where G : struct, IGradient
        {
            public float4 GetNoise4(float4x3 positions, SmallXXHash4 hash, int frequency)
            {
                LatticeSpan4 x = default(L).GetLatticeSpan4(positions.c0, frequency);
                G gradient = default;
                return gradient.EvaluateCombined(lerp(
                    gradient.Evaluate(hash.Eat(x.p0), x.g0),
                    gradient.Evaluate(hash.Eat(x.p1), x.g1), x.t
                ));
            }
        }

        public struct Lattice2D<L, G> : INoise
            where L : struct, ILattice where G : struct, IGradient
        {
            public float4 GetNoise4(float4x3 positions, SmallXXHash4 hash, int frequency)
            {
                LatticeSpan4 x = default(L).GetLatticeSpan4(positions.c0, frequency);
                LatticeSpan4 z = default(L).GetLatticeSpan4(positions.c2, frequency);
                SmallXXHash4 h0 = hash.Eat(x.p0), h1 = hash.Eat(x.p1);
                G gradient = default;
                return gradient.EvaluateCombined(lerp(
                    lerp(
                        gradient.Evaluate(h0.Eat(z.p0), x.g0, z.g0),
                        gradient.Evaluate(h0.Eat(z.p1), x.g0, z.g1), z.t
                    ),
                    lerp(
                        gradient.Evaluate(h1.Eat(z.p0), x.g1, z.g0),
                        gradient.Evaluate(h1.Eat(z.p1), x.g1, z.g1), z.t
                    ), x.t
                ));
            }
        }

        public struct Lattice3D<L, G> : INoise
            where L : struct, ILattice where G : struct, IGradient
        {
            public float4 GetNoise4(float4x3 positions, SmallXXHash4 hash, int frequency)
            {
                LatticeSpan4 x = default(L).GetLatticeSpan4(positions.c0, frequency);
                LatticeSpan4 y = default(L).GetLatticeSpan4(positions.c1, frequency);
                LatticeSpan4 z = default(L).GetLatticeSpan4(positions.c2, frequency);
                SmallXXHash4 h0 = hash.Eat(x.p0), h1 = hash.Eat(x.p1);
                SmallXXHash4 h00 = h0.Eat(y.p0), h01 = h0.Eat(y.p1);
                SmallXXHash4 h10 = h1.Eat(y.p0), h11 = h1.Eat(y.p1);
                G gradient = default;
                return gradient.EvaluateCombined(lerp(
                    lerp(
                        lerp(
                            gradient.Evaluate(h00.Eat(z.p0), x.g0, y.g0, z.g0),
                            gradient.Evaluate(h00.Eat(z.p1), x.g0, y.g0, z.g1), z.t
                        ),
                        lerp(
                            gradient.Evaluate(h01.Eat(z.p0), x.g0, y.g1, z.g0),
                            gradient.Evaluate(h01.Eat(z.p1), x.g0, y.g1, z.g1), z.t
                        ), y.t
                    ),
                    lerp(
                        lerp(
                            gradient.Evaluate(h10.Eat(z.p0), x.g1, y.g0, z.g0),
                            gradient.Evaluate(h10.Eat(z.p1), x.g1, y.g0, z.g1), z.t
                        ),
                        lerp(
                            gradient.Evaluate(h11.Eat(z.p0), x.g1, y.g1, z.g0),
                            gradient.Evaluate(h11.Eat(z.p1), x.g1, y.g1, z.g1), z.t
                        ), y.t
                    ), x.t
                ));
            }
        }
    }
}
