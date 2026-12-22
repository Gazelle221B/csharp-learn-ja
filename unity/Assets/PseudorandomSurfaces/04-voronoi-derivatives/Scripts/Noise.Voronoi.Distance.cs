// Adapted from Catlike Coding by Jasper Flick. Code licensed under MIT-0.
// https://catlikecoding.com/unity/tutorials/pseudorandom-surfaces/voronoi-derivatives/
using Unity.Mathematics;

using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives
{
    public static partial class Noise {

        public interface IVoronoiDistance {
            Sample4 GetDistance (float4 x);

            Sample4 GetDistance (float4 x, float4 y);

            Sample4 GetDistance (float4 x, float4 y, float4 z);

            VoronoiData Finalize1D (VoronoiData data);

            VoronoiData Finalize2D (VoronoiData data);

            VoronoiData Finalize3D (VoronoiData data);

            VoronoiData UpdateVoronoiData (VoronoiData data, Sample4 sample);

            VoronoiData InitialData { get; }
        }

        public struct Worley : IVoronoiDistance {

            public Sample4 GetDistance (float4 x) => new Sample4 {
                v = abs(x),
                dx = select(-1f, 1f, x < 0f)
            };

            public Sample4 GetDistance (float4 x, float4 y) => GetDistance(x, 0f, y);

            public Sample4 GetDistance (float4 x, float4 y, float4 z) => new Sample4 {
                v = x * x + y * y + z * z,
                dx = x,
                dy = y,
                dz = z
            };

            public VoronoiData Finalize1D (VoronoiData data) => data;

            public VoronoiData Finalize2D (VoronoiData data) => Finalize3D(data);

            public VoronoiData Finalize3D (VoronoiData data) {
                bool4 keepA = data.a.v < 1f;
                float4 inverseA = select(0f, rsqrt(max(data.a.v, 1e-30f)), data.a.v > 0f);
                data.a.v = select(1f, sqrt(data.a.v), keepA);
                data.a.dx = select(0f, -data.a.dx * inverseA, keepA);
                data.a.dy = select(0f, -data.a.dy * inverseA, keepA);
                data.a.dz = select(0f, -data.a.dz * inverseA, keepA);

                bool4 keepB = data.b.v < 1f;
                float4 inverseB = select(0f, rsqrt(max(data.b.v, 1e-30f)), data.b.v > 0f);
                data.b.v = select(1f, sqrt(data.b.v), keepB);
                data.b.dx = select(0f, -data.b.dx * inverseB, keepB);
                data.b.dy = select(0f, -data.b.dy * inverseB, keepB);
                data.b.dz = select(0f, -data.b.dz * inverseB, keepB);
                return data;
            }

            public VoronoiData UpdateVoronoiData (VoronoiData data, Sample4 sample) {
                bool4 newMinimum = sample.v < data.a.v;
                data.b = Sample4.Select(
                    Sample4.Select(data.b, sample, sample.v < data.b.v),
                    data.a,
                    newMinimum
                );
                data.a = Sample4.Select(data.a, sample, newMinimum);
                return data;
            }

            public VoronoiData InitialData => new VoronoiData {
                a = new Sample4 { v = 2f },
                b = new Sample4 { v = 2f }
            };
        }

        public struct SmoothWorley : IVoronoiDistance {

            const float smoothLSE = 10f, smoothPoly = 0.25f;

            public Sample4 GetDistance (float4 x) => default(Worley).GetDistance(x);

            public Sample4 GetDistance (float4 x, float4 y) => GetDistance(x, 0f, y);

            public Sample4 GetDistance (float4 x, float4 y, float4 z) {
                float4 v = sqrt(x * x + y * y + z * z);
                float4 inverse = select(0f, 1f / max(v, 1e-30f), v > 0f);
                return new Sample4 {
                    v = v,
                    dx = -x * inverse,
                    dy = -y * inverse,
                    dz = -z * inverse
                };
            }

            public VoronoiData Finalize1D (VoronoiData data) {
                data.a.dx /= data.a.v;
                data.a.v = log(data.a.v) / -smoothLSE;
                data.a = Sample4.Select(default, data.a.Smoothstep, data.a.v > 0f);
                data.b = Sample4.Select(default, data.b.Smoothstep, data.b.v > 0f);
                return data;
            }

            public VoronoiData Finalize2D (VoronoiData data) => Finalize3D(data);

            public VoronoiData Finalize3D (VoronoiData data) {
                data.a.dx /= data.a.v;
                data.a.dy /= data.a.v;
                data.a.dz /= data.a.v;
                data.a.v = log(data.a.v) / -smoothLSE;
                data.a =
                    Sample4.Select(default, data.a.Smoothstep, data.a.v > 0f & data.a.v < 1f);
                data.b =
                    Sample4.Select(default, data.b.Smoothstep, data.b.v > 0f & data.b.v < 1f);
                return data;
            }

            public VoronoiData UpdateVoronoiData (VoronoiData data, Sample4 sample) {
                float4 e = exp(-smoothLSE * sample.v);
                data.a.v += e;
                data.a.dx += e * sample.dx;
                data.a.dy += e * sample.dy;
                data.a.dz += e * sample.dz;

                float4 h = 1f - abs(data.b.v - sample.v) / smoothPoly;
                float4
                    hdx = data.b.dx - sample.dx,
                    hdy = data.b.dy - sample.dy,
                    hdz = data.b.dz - sample.dz;
                // 同じ距離のときは b を残すので、b が近いときと同じ向きにします。二つの傾きの平均になります。
                bool4 ds = data.b.v - sample.v <= 0f;
                hdx = select(-hdx, hdx, ds) * 0.5f * h;
                hdy = select(-hdy, hdy, ds) * 0.5f * h;
                hdz = select(-hdz, hdz, ds) * 0.5f * h;

                bool4 smooth = h > 0f;
                h = 0.25f * smoothPoly * h * h;

                data.b = Sample4.Select(data.b, sample, sample.v < data.b.v);
                data.b.v -= select(0f, h, smooth);
                data.b.dx -= select(0f, hdx, smooth);
                data.b.dy -= select(0f, hdy, smooth);
                data.b.dz -= select(0f, hdz, smooth);
                return data;
            }

            public VoronoiData InitialData => new VoronoiData {
                b = new Sample4 { v = 2f }
            };
        }

        public struct Chebyshev : IVoronoiDistance {

            public Sample4 GetDistance (float4 x) => default(Worley).GetDistance(x);

            public Sample4 GetDistance (float4 x, float4 y) {
                bool4 keepX = abs(x) > abs(y);
                return new Sample4 {
                    v = select(abs(y), abs(x), keepX),
                    dx = select(0f, select(-1f, 1f, x < 0f), keepX),
                    dz = select(select(-1f, 1f, y < 0f), 0f, keepX)
                };
            }

            public Sample4 GetDistance (float4 x, float4 y, float4 z) {
                bool4 keepX = abs(x) > abs(y) & abs(x) > abs(z);
                bool4 keepY = abs(y) > abs(z);
                return new Sample4 {
                    v = select(select(abs(z), abs(y), keepY), abs(x), keepX),
                    dx = select(0f, select(-1f, 1f, x < 0f), keepX),
                    dy = select(select(0f, select(-1f, 1f, y < 0f), keepY), 0f, keepX),
                    dz = select(select(select(-1f, 1f, z < 0f), 0f, keepY), 0f, keepX)
                };
            }

            public VoronoiData Finalize1D (VoronoiData data) => data;

            public VoronoiData Finalize2D (VoronoiData data) => data;

            public VoronoiData Finalize3D (VoronoiData data) => data;

            public VoronoiData UpdateVoronoiData (VoronoiData data, Sample4 sample) =>
                default(Worley).UpdateVoronoiData(data, sample);

            public VoronoiData InitialData => default(Worley).InitialData;
        }
    }
}
