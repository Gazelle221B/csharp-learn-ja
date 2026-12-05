using NUnit.Framework;
using Unity.Collections;
using Unity.Mathematics;
using SN = CSharpLearnJa.PseudorandomNoise.SimplexNoise;

namespace UnityVerify
{
    public class シンプレックスノイズテスト
    {
        static void AssertNear(float4 actual, float4 expected)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(0.000004f));
        }

        [Test]
        public void PN07_一次元の寄与を足すと図解の固定値になる()
        {
            var p = new float4x3(new float4(0.25f, 0.5f, -0.25f, 1.25f), 0f, 0f);
            AssertNear(new SN.Noise.Simplex1D<SN.Noise.Value>().GetNoise4(p, SN.SmallXXHash4.Seed(0), 1),
                new float4(0.09650735294f, 0.38382352941f, 0.02754480699f, 0.65380476409f));
            float4 atCorners = new SN.Noise.Simplex1D<SN.Noise.Value>().GetNoise4(
                new float4x3(new float4(-1, 0, 1, 2), 0f, 0f), SN.SmallXXHash4.Seed(0), 1);
            AssertNear(atCorners, SN.SmallXXHash4.Seed(0).Eat(new int4(-1, 0, 1, 2)).Floats01A * 2f - 1f);
        }

        [Test]
        public void PN07_三角形の三つの角で固定値と全候補の合計に一致する()
        {
            var p = new float4x3(new float4(0.25f, 0.5f, 1f, -0.5f), 0f,
                new float4(0.5f, 0.25f, 1f, 0.25f));
            float4 actual = new SN.Noise.Simplex2D<SN.Noise.Value>().GetNoise4(p, SN.SmallXXHash4.Seed(0), 1);
            AssertNear(actual, new float4(-0.01695865298f, -0.02606021780f, 0.12156862745f, -0.07306265347f));
            for (int lane = 0; lane < 4; lane++)
                Assert.That(actual[lane], Is.EqualTo(AllKernels(new float3(p.c0[lane], 0f, p.c2[lane]), 2)).Within(0.000004f));
        }

        [Test]
        public void PN07_四面体の四つの角は全順列と境目で八候補の合計に一致する()
        {
            float3[] points = {
                new float3(0.8f, 0.5f, 0.2f), new float3(0.8f, 0.2f, 0.5f),
                new float3(0.5f, 0.8f, 0.2f), new float3(0.2f, 0.8f, 0.5f),
                new float3(0.5f, 0.2f, 0.8f), new float3(0.2f, 0.5f, 0.8f),
                new float3(0.4f), new float3(-0.5f, 0.25f, 0.1f), new float3(0.25f, 0.3f, 0.5f)
            };
            foreach (float3 point in points)
            {
                float4 actual = new SN.Noise.Simplex3D<SN.Noise.Value>().GetNoise4(
                    new float4x3(point.x, point.y, point.z), SN.SmallXXHash4.Seed(0), 1);
                AssertNear(actual, AllKernels(point, 3));
            }
            AssertNear(new SN.Noise.Simplex3D<SN.Noise.Value>().GetNoise4(
                new float4x3(0.25f, 0.3f, 0.5f), SN.SmallXXHash4.Seed(0), 1), -0.24758581260f);
        }

        // 角を選ぶ bool4 の式を使わず、周りの角をすべて足す独立した比較用計算。
        static float AllKernels(float3 point, int dimensions)
        {
            float scale = dimensions == 2 ? 1f / math.sqrt(3f) : 0.6f;
            point *= scale;
            float skew = dimensions == 2
                ? (point.x + point.z) * ((math.sqrt(3f) - 1f) / 2f)
                : math.csum(point) / 3f;
            int3 lower = (int3)math.floor(point + skew);
            float sum = 0f;
            for (int x = 0; x <= 1; x++)
            for (int y = 0; y <= (dimensions == 3 ? 1 : 0); y++)
            for (int z = 0; z <= 1; z++)
            {
                int3 corner = lower + new int3(x, y, z);
                if (dimensions == 2) corner.y = 0;
                float unskew = dimensions == 2
                    ? (corner.x + corner.z) * ((3f - math.sqrt(3f)) / 6f)
                    : math.csum(corner) / 6f;
                float3 delta = point - corner + unskew;
                if (dimensions == 2) delta.y = 0;
                float falloff = math.max(0f, 0.5f - math.lengthsq(delta));
                SN.SmallXXHash hash = SN.SmallXXHash.Seed(0).Eat(corner.x);
                if (dimensions == 3) hash = hash.Eat(corner.y);
                hash = hash.Eat(corner.z);
                sum += falloff * falloff * falloff * 8f * (((uint)hash & 255u) / 255f * 2f - 1f);
            }
            return sum;
        }

        [Test]
        public void PN07_円と球の勾配の長さは一でハッシュの選択は混合前に行う()
        {
            var a = SN.SmallXXHash4.Seed(0).Eat(new int4(-1, 0, 1, 2));
            var b = SN.SmallXXHash4.Seed(7).Eat(new int4(2, 1, 0, -1));
            bool4 choice = new bool4(false, true, true, false);
            Assert.That((uint4)SN.SmallXXHash4.Select(a, b, choice).Eat(5),
                Is.EqualTo(math.select((uint4)a.Eat(5), (uint4)b.Eat(5), choice)));
            float4 gx = SN.Noise.BaseGradients.Circle(a, 1f, 0f);
            float4 gz = SN.Noise.BaseGradients.Circle(a, 0f, 1f);
            AssertNear(gx * gx + gz * gz, 1f);
            gx = SN.Noise.BaseGradients.Sphere(a, 1f, 0f, 0f);
            float4 gy = SN.Noise.BaseGradients.Sphere(a, 0f, 1f, 0f);
            gz = SN.Noise.BaseGradients.Sphere(a, 0f, 0f, 1f);
            AssertNear(gx * gx + gy * gy + gz * gz, 1f);
        }

        [Test]
        public void PN07_全次元の勾配は再現性と範囲を保ち乱流は合計の絶対値になる()
        {
            SN.Noise.INoise[] regular = { new SN.Noise.Simplex1D<SN.Noise.Simplex>(),
                new SN.Noise.Simplex2D<SN.Noise.Simplex>(), new SN.Noise.Simplex3D<SN.Noise.Simplex>() };
            SN.Noise.INoise[] turbulence = { new SN.Noise.Simplex1D<SN.Noise.Turbulence<SN.Noise.Simplex>>(),
                new SN.Noise.Simplex2D<SN.Noise.Turbulence<SN.Noise.Simplex>>(),
                new SN.Noise.Simplex3D<SN.Noise.Turbulence<SN.Noise.Simplex>>() };
            for (int dimensions = 0; dimensions < 3; dimensions++)
            {
                for (int i = -24; i <= 24; i++)
                {
                    var p = new float4x3(i * 0.137f + new float4(0f, 0.17f, 0.31f, 0.73f), i * 0.21f, i * -0.19f);
                    float4 actual = regular[dimensions].GetNoise4(p, SN.SmallXXHash4.Seed(7), 3);
                    AssertNear(actual, regular[dimensions].GetNoise4(p, SN.SmallXXHash4.Seed(7), 3));
                    Assert.That(math.cmax(math.abs(actual)), Is.LessThanOrEqualTo(1.0001f));
                    AssertNear(turbulence[dimensions].GetNoise4(p, SN.SmallXXHash4.Seed(7), 3), math.abs(actual));
                }
                var sample = new float4x3(0.25f, 0.3f, 0.5f);
                Assert.That(math.any(regular[dimensions].GetNoise4(sample, SN.SmallXXHash4.Seed(7), 3) !=
                    regular[dimensions].GetNoise4(sample, SN.SmallXXHash4.Seed(8), 3)), Is.True);
            }
        }

        [Test]
        public void PN07_ジョブは四点を別々に計算した固定値を返す()
        {
            using var positions = new NativeArray<float3x4>(new[] { new float3x4(
                new float3(0.25f, 0f, 0.5f), new float3(0.5f, 0f, 0.25f),
                new float3(1f, 0f, 1f), new float3(-0.5f, 0f, 0.25f)) }, Allocator.TempJob);
            using var output = new NativeArray<float4>(1, Allocator.TempJob);
            var identity = new float3x4(new float3(1, 0, 0), new float3(0, 1, 0),
                new float3(0, 0, 1), new float3(0));
            var settings = SN.Noise.Settings.Default;
            settings.frequency = 1;
            SN.Noise.Job<SN.Noise.Simplex2D<SN.Noise.Value>>.ScheduleParallel(
                positions, output, 1, settings, identity, default).Complete();
            AssertNear(output[0], new float4(-0.01695865298f, -0.02606021780f, 0.12156862745f, -0.07306265347f));
        }
    }
}
