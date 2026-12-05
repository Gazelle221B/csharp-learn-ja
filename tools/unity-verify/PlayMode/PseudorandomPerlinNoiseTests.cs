using NUnit.Framework;
using Unity.Collections;
using Unity.Mathematics;
using PN = CSharpLearnJa.PseudorandomNoise.PerlinNoise;
using VN = CSharpLearnJa.PseudorandomNoise.ValueNoise;

namespace UnityVerify
{
    public class パーリンノイズテスト
    {
        static void AssertNear(float4 actual, float4 expected)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(0.000003f));
        }

        [Test]
        public void PN04_格子点では全次元のパーリンノイズが零になる()
        {
            PN.Noise.INoise[] variants = {
                new PN.Noise.Lattice1D<PN.Noise.Perlin>(),
                new PN.Noise.Lattice2D<PN.Noise.Perlin>(),
                new PN.Noise.Lattice3D<PN.Noise.Perlin>()
            };
            float4x3 p = new float4x3(new float4(-3, -1, 0, 2),
                new float4(1, 0, -2, 3), new float4(2, -3, 1, 0));
            foreach (PN.Noise.INoise variant in variants)
                AssertNear(variant.GetNoise4(p, PN.SmallXXHash4.Seed(42)), 0f);
        }

        [Test]
        public void PN04_四隅からの内積と図解の点が既知の値になる()
        {
            var hash = PN.SmallXXHash4.Seed(0).Eat(new int4(0, 0, 1, 1))
                .Eat(new int4(0, 1, 0, 1));
            float4 values = new PN.Noise.Perlin().Evaluate(hash,
                new float4(0.25f, 0.25f, -0.75f, -0.75f),
                new float4(0.5f, -0.5f, 0.5f, -0.5f));
            AssertNear(values, new float4(0.791229659f, -0.725293854f, -1.095266981f, -1.047646678f));
            AssertNear(new PN.Noise.Lattice2D<PN.Noise.Perlin>().GetNoise4(
                new float4x3(0.25f, 0, 0.5f), PN.SmallXXHash4.Seed(0)), -0.08135731390f);
            AssertNear(new PN.Noise.Lattice3D<PN.Noise.Perlin>().GetNoise4(
                new float4x3(0.25f, 0.3f, 0.5f), PN.SmallXXHash4.Seed(0)), 0.16237266805f);
        }

        [Test]
        public void PN04_一次元の向きと大きさは別のビットから決まる()
        {
            var hash = PN.SmallXXHash4.Seed(0).Eat(new int4(0, 1, 4, 6));
            // 独立した整数計算で求めたハッシュの下位バイトと第 9 ビット。
            Assert.That(hash.BytesA, Is.EqualTo(new uint4(131, 240, 22, 96)));
            AssertNear(new PN.Noise.Perlin().Evaluate(hash, 0.25f),
                new float4(-0.378431373f, -0.485294118f, 0.271568627f, 0.344117647f));
        }

        [Test]
        public void PN04_勾配を値に切り替えると前回と同じ結果になる()
        {
            float4x3 p = new float4x3(new float4(-0.75f, 0.25f, 1.1f, 2.9f),
                new float4(0.2f, -1.2f, 0.7f, 1.8f), new float4(0.5f, 0.8f, -0.3f, 1.1f));
            AssertNear(new PN.Noise.Lattice1D<PN.Noise.Value>().GetNoise4(p, PN.SmallXXHash4.Seed(7)),
                new VN.Noise.Lattice1D().GetNoise4(p, VN.SmallXXHash4.Seed(7)));
            AssertNear(new PN.Noise.Lattice2D<PN.Noise.Value>().GetNoise4(p, PN.SmallXXHash4.Seed(7)),
                new VN.Noise.Lattice2D().GetNoise4(p, VN.SmallXXHash4.Seed(7)));
            AssertNear(new PN.Noise.Lattice3D<PN.Noise.Value>().GetNoise4(p, PN.SmallXXHash4.Seed(7)),
                new VN.Noise.Lattice3D().GetNoise4(p, VN.SmallXXHash4.Seed(7)));
        }

        [Test]
        public void PN04_全次元で種による再現性と出力範囲を守る()
        {
            PN.Noise.INoise[] variants = {
                new PN.Noise.Lattice1D<PN.Noise.Perlin>(),
                new PN.Noise.Lattice2D<PN.Noise.Perlin>(),
                new PN.Noise.Lattice3D<PN.Noise.Perlin>()
            };
            foreach (PN.Noise.INoise variant in variants)
            {
                for (int i = -32; i <= 32; i++)
                {
                    float4x3 p = new float4x3(new float4(i * 0.13f) + new float4(0, 0.1f, 0.3f, 0.7f),
                        i * 0.17f, i * -0.19f);
                    float4 first = variant.GetNoise4(p, PN.SmallXXHash4.Seed(7));
                    AssertNear(first, variant.GetNoise4(p, PN.SmallXXHash4.Seed(7)));
                    Assert.That(math.cmax(math.abs(first)), Is.LessThanOrEqualTo(1.0001f));
                }
                float4x3 sample = new float4x3(0.25f, 0.3f, 0.5f);
                Assert.That(math.any(variant.GetNoise4(sample, PN.SmallXXHash4.Seed(7)) !=
                    variant.GetNoise4(sample, PN.SmallXXHash4.Seed(8))), Is.True);
            }
        }

        [Test]
        public void PN04_ジョブで四点を計算しても図解の値と一致する()
        {
            using var positions = new NativeArray<float3x4>(new[] { new float3x4(
                new float3(0.25f, 0, 0.5f), new float3(-0.25f, 0, 0.5f),
                new float3(0.7f, 0, 0.3f), new float3(0, 0, 0)) }, Allocator.TempJob);
            using var output = new NativeArray<float4>(1, Allocator.TempJob);
            var identity = new float3x4(new float3(1, 0, 0), new float3(0, 1, 0),
                new float3(0, 0, 1), new float3(0));
            PN.Noise.Job<PN.Noise.Lattice2D<PN.Noise.Perlin>>.ScheduleParallel(
                positions, output, 1, 0, identity, default).Complete();
            Assert.That(output[0].x, Is.EqualTo(-0.08135731390f).Within(0.000003f));
            Assert.That(output[0].w, Is.EqualTo(0f));
            AssertNear(output[0], new PN.Noise.Lattice2D<PN.Noise.Perlin>().GetNoise4(
                math.transpose(positions[0]), PN.SmallXXHash4.Seed(0)));
        }
    }
}
