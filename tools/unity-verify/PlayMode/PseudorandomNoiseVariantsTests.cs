using NUnit.Framework;
using Unity.Collections;
using Unity.Mathematics;
using NV = CSharpLearnJa.PseudorandomNoise.NoiseVariants;

namespace UnityVerify
{
    public class ノイズの重ね合わせテスト
    {
        static void AssertNear(float4 actual, float4 expected)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(0.000003f));
        }

        static NV.Noise.Settings ThreeOctaves()
        {
            var settings = NV.Noise.Settings.Default;
            settings.frequency = 2;
            settings.octaves = 3;
            return settings;
        }

        [Test]
        public void PN05_各層の種と周波数と振幅から図解の値になる()
        {
            // 整数のハッシュ計算と五次曲線から別途求めた固定値。
            var p = new float4x3(0.125f, 0f, 0f);
            var hash = NV.SmallXXHash4.Seed(0);
            var noise = new NV.Noise.Lattice1D<NV.Noise.LatticeNormal, NV.Noise.Value>();
            Assert.That((uint4)(hash + 1).Eat(0), Is.EqualTo(new uint4(2491795611u)));
            AssertNear(noise.GetNoise4(p, hash, 2), 0.1159466911764705f);
            AssertNear(noise.GetNoise4(p, hash + 1, 4), 0.180392156862745f);
            AssertNear(noise.GetNoise4(p, hash + 2, 8), -0.48235294117647054f);
            AssertNear(NV.Noise.GetFractalNoise<NV.Noise.Lattice1D<NV.Noise.LatticeNormal, NV.Noise.Value>>(
                p, ThreeOctaves()), 0.04888830532212878f);
        }

        [Test]
        public void PN05_乱流は各層を正に折り返してから足す()
        {
            var p = new float4x3(0.125f, 0f, 0f);
            float4 value = NV.Noise.GetFractalNoise<NV.Noise.Lattice1D<NV.Noise.LatticeNormal,
                NV.Noise.Turbulence<NV.Noise.Value>>>(p, ThreeOctaves());
            AssertNear(value, (0.1159466911764705f + 0.0901960784313725f + 0.12058823529411763f) / 1.75f);
            Assert.That(value.x, Is.GreaterThan(0.18f));
            Assert.That(value.x, Is.Not.EqualTo(math.abs(0.04888830532212878f)).Within(0.01f));
        }

        [Test]
        public void PN05_負の位置も距離を保って格子の番号だけ折り返す()
        {
            var span = new NV.Noise.LatticeTiling().GetLatticeSpan4(
                new float4(-1.125f, -0.125f, 0.875f, 1.875f), 4);
            Assert.That(span.p0, Is.EqualTo(new int4(3)));
            Assert.That(span.p1, Is.EqualTo(new int4(0)));
            AssertNear(span.g0, 0.5f);
            AssertNear(span.g1, -0.5f);
            AssertNear(span.t, 0.5f);
            var edge = new NV.Noise.LatticeTiling().GetLatticeSpan4(new float4(-1f, 0f, 1f, 2f), 4);
            Assert.That(edge.p0, Is.EqualTo(new int4(0)));
            Assert.That(edge.p1, Is.EqualTo(new int4(1)));
            AssertNear(edge.t, 0f);
        }

        [Test]
        public void PN05_全次元で隣のタイルと値と境目の傾きがつながる()
        {
            NV.Noise.INoise[] noises = {
                new NV.Noise.Lattice1D<NV.Noise.LatticeTiling, NV.Noise.Perlin>(),
                new NV.Noise.Lattice2D<NV.Noise.LatticeTiling, NV.Noise.Perlin>(),
                new NV.Noise.Lattice3D<NV.Noise.LatticeTiling, NV.Noise.Perlin>()
            };
            var hash = NV.SmallXXHash4.Seed(12);
            foreach (var noise in noises)
            {
                var p = new float4x3(new float4(-1.125f, -0.125f, 0.125f, 0.875f), 0.25f, -0.375f);
                AssertNear(noise.GetNoise4(p, hash, 4),
                    noise.GetNoise4(new float4x3(p.c0 + 1f, p.c1 + 1f, p.c2 + 1f), hash, 4));
                const float h = 0.0005f;
                var center = new float4x3(0f, 0.2f, 0.3f);
                float4 atEdge = noise.GetNoise4(center, hash, 4);
                float4 left = noise.GetNoise4(new float4x3(-h, 0.2f, 0.3f), hash, 4);
                float4 right = noise.GetNoise4(new float4x3(h, 0.2f, 0.3f), hash, 4);
                Assert.That(math.cmax(math.abs((atEdge - left) / h - (right - atEdge) / h)),
                    Is.LessThan(0.04f));
            }
        }

        [Test]
        public void PN05_振幅零は最初の層だけにして正規化は範囲を保つ()
        {
            var settings = ThreeOctaves();
            settings.persistence = 0f;
            var p = new float4x3(0.125f, 0f, 0f);
            AssertNear(NV.Noise.GetFractalNoise<NV.Noise.Lattice1D<NV.Noise.LatticeNormal, NV.Noise.Value>>(
                p, settings), 0.1159466911764705f);
            settings.persistence = 1f;
            AssertNear(NV.Noise.GetFractalNoise<NV.Noise.Lattice1D<NV.Noise.LatticeNormal, NV.Noise.Value>>(
                p, settings), -0.06200469771241835f);
            settings.octaves = 6;
            for (int i = -24; i <= 24; i++)
            {
                p = new float4x3(new float4(i * 0.13f) + new float4(0.1f, 0.2f, 0.3f, 0.4f),
                    i * -0.17f, i * 0.19f);
                float4 value = NV.Noise.GetFractalNoise<NV.Noise.Lattice3D<NV.Noise.LatticeNormal, NV.Noise.Value>>(
                    p, settings);
                Assert.That(math.cmax(math.abs(value)), Is.LessThanOrEqualTo(1f));
            }
        }

        [Test]
        public void PN05_ジョブは座標変換後に同じ重ね合わせを四点へ書く()
        {
            using var positions = new NativeArray<float3x4>(new[] { new float3x4(
                new float3(0.0625f, 0, 0), new float3(0.125f, 0, 0),
                new float3(-0.125f, 0, 0), new float3(0.25f, 0, 0)) }, Allocator.TempJob);
            using var output = new NativeArray<float4>(1, Allocator.TempJob);
            var domain = new float3x4(new float3(2, 0, 0), new float3(0, 1, 0),
                new float3(0, 0, 1), new float3(0));
            NV.Noise.Job<NV.Noise.Lattice1D<NV.Noise.LatticeNormal, NV.Noise.Value>>.ScheduleParallel(
                positions, output, 1, ThreeOctaves(), domain, default).Complete();
            Assert.That(output[0].x, Is.EqualTo(0.04888830532212878f).Within(0.000003f));
            AssertNear(output[0], NV.Noise.GetFractalNoise<NV.Noise.Lattice1D<NV.Noise.LatticeNormal, NV.Noise.Value>>(
                new float4x3(new float4(0.125f, 0.25f, -0.25f, 0.5f), 0, 0), ThreeOctaves()));
        }
    }
}
