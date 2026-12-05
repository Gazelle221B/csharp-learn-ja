using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using SD = CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives;

namespace UnityVerify
{
    public class シンプレックスの傾きテスト
    {
        static readonly float4x3 Points = new float4x3(
            new float4(0.137f, -0.213f, 0.371f, 1.173f),
            new float4(0.293f, 0.419f, -0.157f, 0.613f),
            new float4(-0.347f, 0.163f, 0.521f, -0.729f));

        static SD.SpaceTRS Identity => new SD.SpaceTRS { scale = new float3(1f) };

        static void AssertNear(float4 actual, float4 expected, float tolerance = 0.00001f)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(tolerance));
        }

        static void AssertDerivatives(SD.Noise.INoise noise)
        {
            const float step = 0.0002f;
            var hash = SD.SmallXXHash4.Seed(7);
            SD.Noise.Sample4 sample = noise.GetNoise4(Points, hash, 3);
            for (int axis = 0; axis < 3; axis++)
            {
                float4x3 before = Points, after = Points;
                before[axis] -= step;
                after[axis] += step;
                float4 difference = (noise.GetNoise4(after, hash, 3).v -
                    noise.GetNoise4(before, hash, 3).v) / (2f * step);
                float4 analytical = axis == 0 ? sample.dx : axis == 1 ? sample.dy : sample.dz;
                Assert.That(math.cmax(math.abs(analytical - difference)), Is.LessThan(0.006f),
                    noise.GetType() + " axis=" + axis);
            }
        }

        [Test]
        public void PS02_一次元の値と傾きが図解の固定値になる()
        {
            var points = new float4x3(new float4(0.25f, 0.5f, 0f, 1f), 0f, 0f);
            SD.Noise.Sample4 sample = new SD.Noise.Simplex1D<SD.Noise.Value>()
                .GetNoise4(points, SD.SmallXXHash4.Seed(0), 1);
            AssertNear(sample.v, new float4(0.09650735294f, 0.38382352941f,
                0.02745098039f, 0.88235294118f));
            AssertNear(sample.dx, new float4(0.72380514706f, 1.44264705882f, 0f, 0f));
            SD.Noise.Settings settings = SD.Noise.Settings.Default;
            settings.frequency = 1;
            SD.Noise.Sample4 surface = SD.ProceduralSurface.Evaluate(new float3(0.25f, 0f, 0.5f),
                settings, Identity, 0.4f, SD.NoiseType.SimplexValue);
            AssertNear(surface.v, -0.0067835f);
            AssertNear(surface.dx, 0.0568683f);
            AssertNear(surface.dz, 0.0270936f);
            Mesh mesh = SD.ProceduralSurface.Build(4, settings, Identity, 0.4f, SD.NoiseType.SimplexValue);
            try
            {
                // 格子の最終行、左から四つ目が (0.25, 0, 0.5)。
                Assert.That(Vector3.Distance(mesh.normals[23], new Vector3(-0.0567558f, 0.998022f, -0.02704f)),
                    Is.LessThan(0.00001f));
            }
            finally { Object.DestroyImmediate(mesh); }
        }

        [Test]
        public void PS02_値シンプレックスの全方向の傾きが小さな差分と一致する()
        {
            AssertDerivatives(new SD.Noise.Simplex1D<SD.Noise.Value>());
            AssertDerivatives(new SD.Noise.Simplex2D<SD.Noise.Value>());
            AssertDerivatives(new SD.Noise.Simplex3D<SD.Noise.Value>());
        }

        [Test]
        public void PS02_勾配シンプレックスの全方向の傾きが小さな差分と一致する()
        {
            AssertDerivatives(new SD.Noise.Simplex1D<SD.Noise.Simplex>());
            AssertDerivatives(new SD.Noise.Simplex2D<SD.Noise.Simplex>());
            AssertDerivatives(new SD.Noise.Simplex3D<SD.Noise.Simplex>());
        }

        [Test]
        public void PS02_乱流を丸めると値の符号に合わせて傾きも変わる()
        {
            var source = new SD.Noise.Sample4
            {
                v = new float4(-0.5f, -0.25f, 0f, 0.5f), dx = 2f, dy = -3f, dz = 4f
            };
            SD.Noise.Sample4 sample = new SD.Noise.Smoothstep<SD.Noise.Turbulence<SD.Noise.Value>>()
                .EvaluateCombined(source);
            AssertNear(sample.v, new float4(0.5f, 0.15625f, 0f, 0.5f));
            AssertNear(sample.dx, new float4(-3f, -2.25f, 0f, 3f));
            AssertNear(sample.dy, new float4(4.5f, 3.375f, 0f, -4.5f));
            AssertNear(sample.dz, new float4(-6f, -4.5f, 0f, 6f));
        }

        [Test]
        public void PS02_重ねたノイズも周波数と重みを含めた傾きになる()
        {
            SD.Noise.Settings settings = SD.Noise.Settings.Default;
            settings.frequency = 2;
            settings.seed = 11;
            settings.octaves = 3;
            settings.persistence = 0.4f;
            const float step = 0.0002f;
            SD.Noise.Sample4 sample = SD.Noise.GetFractalNoise<SD.Noise.Simplex3D<SD.Noise.Simplex>>(Points, settings);
            float4x3 before = Points, after = Points;
            before.c0 -= step;
            after.c0 += step;
            float4 difference = (SD.Noise.GetFractalNoise<SD.Noise.Simplex3D<SD.Noise.Simplex>>(after, settings).v -
                SD.Noise.GetFractalNoise<SD.Noise.Simplex3D<SD.Noise.Simplex>>(before, settings).v) / (2f * step);
            AssertNear(sample.dx, difference, 0.008f);
        }

        [Test]
        public void PS02_回転と不均一な拡大後も法線が面に垂直で接線が直交する()
        {
            SD.Noise.Settings settings = SD.Noise.Settings.Default;
            settings.frequency = 2;
            var domain = new SD.SpaceTRS
            {
                translation = new float3(0.17f, -0.23f, 0.31f),
                rotation = new float3(27f, 39f, -13f), scale = new float3(1.3f, 0.7f, 1.9f)
            };
            Mesh mesh = SD.ProceduralSurface.Build(8, settings, domain, 0.4f, dimensions: 3);
            try
            {
                const float step = 0.0002f;
                for (int i = 0; i < mesh.vertexCount; i++)
                {
                    Vector3 vertex = mesh.vertices[i];
                    var point = new float3(vertex.x, 0f, vertex.z);
                    float dx = (SD.ProceduralSurface.Evaluate(point + new float3(step, 0f, 0f), settings, domain, 0.4f, dimensions: 3).v.x -
                        SD.ProceduralSurface.Evaluate(point - new float3(step, 0f, 0f), settings, domain, 0.4f, dimensions: 3).v.x) / (2f * step);
                    float dz = (SD.ProceduralSurface.Evaluate(point + new float3(0f, 0f, step), settings, domain, 0.4f, dimensions: 3).v.x -
                        SD.ProceduralSurface.Evaluate(point - new float3(0f, 0f, step), settings, domain, 0.4f, dimensions: 3).v.x) / (2f * step);
                    Vector3 normal = mesh.normals[i];
                    Vector3 expected = new Vector3(-dx, 1f, -dz).normalized;
                    Assert.That(Vector3.Distance(normal, expected), Is.LessThan(0.004f));
                    Assert.That(normal.magnitude, Is.EqualTo(1f).Within(0.00002f));
                    Vector4 tangent = mesh.tangents[i];
                    Assert.That(Vector3.Dot(normal, new Vector3(tangent.x, tangent.y, tangent.z)), Is.EqualTo(0f).Within(0.00002f));
                }
            }
            finally { Object.DestroyImmediate(mesh); }
        }
    }
}
