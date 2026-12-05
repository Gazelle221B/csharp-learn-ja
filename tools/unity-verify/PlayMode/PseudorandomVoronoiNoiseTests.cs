using NUnit.Framework;
using Unity.Collections;
using Unity.Mathematics;
using VN = CSharpLearnJa.PseudorandomNoise.VoronoiNoise;

namespace UnityVerify
{
    public class ボロノイノイズテスト
    {
        static void AssertNear(float4 actual, float4 expected)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(0.000003f));
        }

        [Test]
        public void PN06_最小距離と二番目の距離を別々に更新する()
        {
            var minima = new float4x2(new float4(0.3f), new float4(0.7f));
            minima = VN.Noise.UpdateVoronoiMinima(minima, new float4(0.1f, 0.5f, 0.9f, 0.3f));
            AssertNear(minima.c0, new float4(0.1f, 0.3f, 0.3f, 0.3f));
            AssertNear(minima.c1, new float4(0.3f, 0.5f, 0.7f, 0.3f));
            AssertNear(new VN.Noise.F2MinusF1().Evaluate(minima), new float4(0.2f, 0.2f, 0.4f, 0));
        }

        [Test]
        public void PN06_三次元の二点に五ビットずつを割り当てる()
        {
            var hash = VN.SmallXXHash4.Seed(0).Eat(0).Eat(0).Eat(0);
            int[] expected = { 20, 25, 24, 22, 18, 1 };
            for (int i = 0; i < expected.Length; i++)
            {
                Assert.That(hash.GetBits(5, i * 5), Is.EqualTo(new uint4((uint)expected[i])));
                AssertNear(hash.GetBitsAsFloats01(5, i * 5), expected[i] / 31f);
            }
        }

        [Test]
        public void PN06_隣のマスの点と距離の測り方を既知の値で確かめる()
        {
            // 独立した整数のハッシュ計算と距離の計算で求めた期待値。
            var hash = VN.SmallXXHash4.Seed(0);
            var p = new float4x3(0.25f, 0.3f, 0.5f);
            AssertNear(new VN.Noise.Voronoi1D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F1>()
                .GetNoise4(p, hash, 1), 0.263725490f);
            AssertNear(new VN.Noise.Voronoi1D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F2>()
                .GetNoise4(p, hash, 1), 0.720588235f);
            AssertNear(new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F1>()
                .GetNoise4(p, hash, 1), 0.307282179f);
            AssertNear(new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F2>()
                .GetNoise4(p, hash, 1), 0.334836576f);
            AssertNear(new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F2MinusF1>()
                .GetNoise4(p, hash, 1), 0.027554397f);
            AssertNear(new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Chebyshev, VN.Noise.F1>()
                .GetNoise4(p, hash, 1), 0.224509804f);
            AssertNear(new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Chebyshev, VN.Noise.F2>()
                .GetNoise4(p, hash, 1), 0.312745098f);
            AssertNear(new VN.Noise.Voronoi3D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F1>()
                .GetNoise4(p, hash, 1), 0.698446693f);
            AssertNear(new VN.Noise.Voronoi3D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F2>()
                .GetNoise4(p, hash, 1), 0.713335513f);
            var acrossBoundary = new float4x3(0.05f, 0f, 0.5f);
            AssertNear(new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F1>()
                .GetNoise4(acrossBoundary, hash, 1), 0.164369990f);
            AssertNear(new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F2>()
                .GetNoise4(acrossBoundary, hash, 1), 0.473525350f);
        }

        [Test]
        public void PN06_負の座標と境目の隣のマスも一周して同じ模様になる()
        {
            Assert.That(new VN.Noise.LatticeTiling().ValidateSingleStep(new int4(-1, 0, 3, 4), 4),
                Is.EqualTo(new int4(3, 0, 3, 0)));
            VN.Noise.INoise[] variants = {
                new VN.Noise.Voronoi1D<VN.Noise.LatticeTiling, VN.Noise.Worley, VN.Noise.F2>(),
                new VN.Noise.Voronoi2D<VN.Noise.LatticeTiling, VN.Noise.Worley, VN.Noise.F2MinusF1>(),
                new VN.Noise.Voronoi3D<VN.Noise.LatticeTiling, VN.Noise.Worley, VN.Noise.F1>(),
                new VN.Noise.Voronoi2D<VN.Noise.LatticeTiling, VN.Noise.Chebyshev, VN.Noise.F2>(),
                new VN.Noise.Voronoi3D<VN.Noise.LatticeTiling, VN.Noise.Chebyshev, VN.Noise.F2MinusF1>()
            };
            var p = new float4x3(new float4(-1.875f, -0.125f, 0f, 0.875f),
                new float4(0f, 0.125f, -0.25f, 0.375f), new float4(-0.125f, 0f, 0.875f, 1f));
            foreach (var variant in variants)
            {
                float4 expected = variant.GetNoise4(p, VN.SmallXXHash4.Seed(7), 4);
                AssertNear(variant.GetNoise4(p + new float4x3(1f, 0f, 0f), VN.SmallXXHash4.Seed(7), 4), expected);
                AssertNear(variant.GetNoise4(p + new float4x3(0f, 1f, 0f), VN.SmallXXHash4.Seed(7), 4), expected);
                AssertNear(variant.GetNoise4(p + new float4x3(0f, 0f, 1f), VN.SmallXXHash4.Seed(7), 4), expected);
            }
        }

        [Test]
        public void PN06_同じ種で再現し種を変えると距離が変わり範囲を守る()
        {
            VN.Noise.INoise[] variants = {
                new VN.Noise.Voronoi1D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F1>(),
                new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F1>(),
                new VN.Noise.Voronoi3D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F2MinusF1>(),
                new VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Chebyshev, VN.Noise.F2MinusF1>(),
                new VN.Noise.Voronoi3D<VN.Noise.LatticeNormal, VN.Noise.Chebyshev, VN.Noise.F1>()
            };
            foreach (var variant in variants)
            {
                for (int i = -24; i <= 24; i++)
                {
                    var p = new float4x3(new float4(i * 0.13f) + new float4(0f, 0.1f, 0.3f, 0.7f),
                        i * 0.17f, i * -0.19f);
                    float4 first = variant.GetNoise4(p, VN.SmallXXHash4.Seed(7), 3);
                    AssertNear(first, variant.GetNoise4(p, VN.SmallXXHash4.Seed(7), 3));
                    Assert.That(math.cmin(first), Is.GreaterThanOrEqualTo(0f));
                    Assert.That(math.cmax(first), Is.LessThanOrEqualTo(1.00001f));
                }
                var sample = new float4x3(0.25f, 0.3f, 0.5f);
                Assert.That(math.any(variant.GetNoise4(sample, VN.SmallXXHash4.Seed(7), 3) !=
                    variant.GetNoise4(sample, VN.SmallXXHash4.Seed(8), 3)), Is.True);
            }
        }

        [Test]
        public void PN06_ジョブでも図解の最短距離と種を使って計算する()
        {
            using var positions = new NativeArray<float3x4>(new[] { new float3x4(
                new float3(0.25f, 0, 0.5f), new float3(0.25f, 0, 0.5f),
                new float3(0.25f, 0, 0.5f), new float3(0.25f, 0, 0.5f)) }, Allocator.TempJob);
            using var output = new NativeArray<float4>(1, Allocator.TempJob);
            var identity = new float3x4(new float3(1, 0, 0), new float3(0, 1, 0),
                new float3(0, 0, 1), new float3(0));
            var settings = VN.Noise.Settings.Default;
            settings.frequency = 1;
            VN.Noise.Job<VN.Noise.Voronoi2D<VN.Noise.LatticeNormal, VN.Noise.Worley, VN.Noise.F1>>
                .ScheduleParallel(positions, output, 1, settings, identity, default).Complete();
            AssertNear(output[0], 0.307282179f);
        }
    }
}
