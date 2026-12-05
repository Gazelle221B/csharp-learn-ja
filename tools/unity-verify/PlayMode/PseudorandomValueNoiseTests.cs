using NUnit.Framework;
using Unity.Collections;
using Unity.Mathematics;
using VN = CSharpLearnJa.PseudorandomNoise.ValueNoise;

namespace UnityVerify
{
    public class 値ノイズテスト
    {
        static float4x3 Points(float4 x, float4 y, float4 z)
        {
            return new float4x3(x, y, z);
        }

        static void AssertNear(float4 actual, float4 expected)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(0.000002f));
        }

        [Test]
        public void PN03_五次補間の端と中央と四分の一が既知の値になる()
        {
            AssertNear(VN.Noise.Fade(new float4(0f, 0.25f, 0.5f, 1f)),
                new float4(0f, 0.103515625f, 0.5f, 1f));
        }

        [Test]
        public void PN03_負の座標でも左の格子と右の格子を選ぶ()
        {
            VN.Noise.LatticeSpan4 span = VN.Noise.GetLatticeSpan4(
                new float4(-1.25f, -0.25f, 0f, 1.25f));
            Assert.That(span.p0, Is.EqualTo(new int4(-2, -1, 0, 1)));
            Assert.That(span.p1, Is.EqualTo(new int4(-1, 0, 1, 2)));
            AssertNear(span.t, new float4(0.896484375f, 0.896484375f, 0f, 0.103515625f));
        }

        [Test]
        public void PN03_二次元の四隅と図解内の点が既知の値になる()
        {
            var noise = new VN.Noise.Lattice2D();
            VN.SmallXXHash4 hash = VN.SmallXXHash4.Seed(0);
            float4 corners = noise.GetNoise4(
                Points(new float4(0, 0, 1, 1), 0, new float4(0, 1, 0, 1)), hash);
            AssertNear(corners, new float4(121, 99, 22, 143) * (2f / 255f) - 1f);
            AssertNear(noise.GetNoise4(Points(0.25f, 0, 0.5f), hash), -0.15958180147f);
        }

        [Test]
        public void PN03_三次元の格子点では三座標のハッシュ値と一致する()
        {
            var noise = new VN.Noise.Lattice3D();
            var hash = VN.SmallXXHash4.Seed(42);
            int4 x = new int4(-3, -1, 0, 2);
            int4 y = new int4(1, 0, -2, 3);
            int4 z = new int4(2, -3, 1, 0);
            float4 expected = hash.Eat(x).Eat(y).Eat(z).Floats01A * 2f - 1f;
            AssertNear(noise.GetNoise4(Points(x, y, z), hash), expected);
            AssertNear(noise.GetNoise4(Points(0.25f, 0.3f, 0.5f),
                VN.SmallXXHash4.Seed(0)), -0.24606766268f);
        }

        [Test]
        public void PN03_種を固定すると再現でき全次元で範囲を守る()
        {
            VN.Noise.INoise[] variants = {
                new VN.Noise.Lattice1D(), new VN.Noise.Lattice2D(), new VN.Noise.Lattice3D()
            };
            foreach (VN.Noise.INoise variant in variants)
            {
                for (int i = -20; i <= 20; i++)
                {
                    float4x3 p = Points(new float4(i * 0.13f) + new float4(0, 0.1f, 0.3f, 0.7f),
                        i * 0.17f, i * -0.19f);
                    float4 first = variant.GetNoise4(p, VN.SmallXXHash4.Seed(7));
                    AssertNear(first, variant.GetNoise4(p, VN.SmallXXHash4.Seed(7)));
                    Assert.That(math.cmin(first), Is.GreaterThanOrEqualTo(-1.00001f));
                    Assert.That(math.cmax(first), Is.LessThanOrEqualTo(1.00001f));
                }
                float4x3 sample = Points(0.25f, 0.3f, 0.5f);
                Assert.That(math.any(variant.GetNoise4(sample, VN.SmallXXHash4.Seed(7)) !=
                    variant.GetNoise4(sample, VN.SmallXXHash4.Seed(8))), Is.True);
            }
        }

        [Test]
        public void PN03_ジョブは四点それぞれに座標変換を適用する()
        {
            using var positions = new NativeArray<float3x4>(new[] { new float3x4(
                new float3(0, 0, 0), new float3(0.1f, 0, 0.2f),
                new float3(0.2f, 0, 0.1f), new float3(-0.1f, 0.3f, -0.2f)) }, Allocator.TempJob);
            using var output = new NativeArray<float4>(1, Allocator.TempJob);
            float3x4 matrix = new float3x4(new float3(2, 0, 0), new float3(0, 3, 0),
                new float3(0, 0, 4), new float3(0.25f, 0, 0.5f));
            VN.Noise.Job<VN.Noise.Lattice2D>.ScheduleParallel(
                positions, output, 1, 0, matrix, default).Complete();
            Assert.That(output[0].x, Is.EqualTo(-0.15958180147f).Within(0.000002f));
            float4x3 p = math.transpose(positions[0]);
            float4x3 transformed = new float4x3(p.c0 * 2 + 0.25f, p.c1 * 3, p.c2 * 4 + 0.5f);
            AssertNear(output[0], new VN.Noise.Lattice2D().GetNoise4(transformed, VN.SmallXXHash4.Seed(0)));
        }
    }
}
