using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using PD = CSharpLearnJa.PseudorandomSurfaces.PerlinDerivatives;
using PN = CSharpLearnJa.PseudorandomNoise.SimplexNoise;

namespace UnityVerify
{
    public class パーリンの傾きテスト
    {
        static readonly float4x3 Points = new float4x3(
            new float4(0.137f, -0.213f, 0.371f, 1.173f),
            new float4(0.293f, 0.419f, -0.157f, 0.613f),
            new float4(-0.347f, 0.163f, 0.521f, -0.729f));

        static void AssertNear(float4 actual, float4 expected, float tolerance = 0.00001f)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(tolerance));
        }

        static void AssertDerivatives(PD.Noise.INoise noise)
        {
            const float step = 0.0002f;
            var hash = PD.SmallXXHash4.Seed(7);
            PD.Noise.Sample4 sample = noise.GetNoise4(Points, hash, 3);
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
        public void PS03_補間曲線と値ノイズの傾きが図解の固定値になる()
        {
            PD.Noise.LatticeSpan4 span = new PD.Noise.LatticeNormal().GetLatticeSpan4(0.25f, 1);
            AssertNear(span.t, 0.103515625f);
            AssertNear(span.dt, 1.0546875f);
            PD.Noise.Sample4 value = new PD.Noise.Lattice1D<PD.Noise.LatticeNormal, PD.Noise.Value>()
                .GetNoise4(new float4x3(0.25f, 0f, 0f), PD.SmallXXHash4.Seed(0), 1);
            AssertNear(value.v, 0.11594669118f);
            AssertNear(value.dx, 0.90165441176f);
            PD.Noise.Sample4 perlin = new PD.Noise.Lattice1D<PD.Noise.LatticeNormal, PD.Noise.Perlin>()
                .GetNoise4(new float4x3(0.25f, 0f, 0f), PD.SmallXXHash4.Seed(0), 1);
            AssertNear(perlin.v, -0.188551f);
            AssertNear(perlin.dx, 0.3766544f);
        }

        [Test]
        public void PS03_値ノイズの全方向の傾きが小さな差分と一致する()
        {
            AssertDerivatives(new PD.Noise.Lattice1D<PD.Noise.LatticeNormal, PD.Noise.Value>());
            AssertDerivatives(new PD.Noise.Lattice2D<PD.Noise.LatticeNormal, PD.Noise.Value>());
            AssertDerivatives(new PD.Noise.Lattice3D<PD.Noise.LatticeNormal, PD.Noise.Value>());
        }

        [Test]
        public void PS03_パーリンノイズの全方向の傾きが小さな差分と一致する()
        {
            AssertDerivatives(new PD.Noise.Lattice1D<PD.Noise.LatticeNormal, PD.Noise.Perlin>());
            AssertDerivatives(new PD.Noise.Lattice2D<PD.Noise.LatticeNormal, PD.Noise.Perlin>());
            AssertDerivatives(new PD.Noise.Lattice3D<PD.Noise.LatticeNormal, PD.Noise.Perlin>());
            AssertDerivatives(new PD.Noise.Lattice2D<PD.Noise.LatticeNormal,
                PD.Noise.Smoothstep<PD.Noise.Turbulence<PD.Noise.Perlin>>>());
        }

        [Test]
        public void PS03_繰り返す模様では負の座標でも一周後の値と傾きが一致する()
        {
            var noise = new PD.Noise.Lattice3D<PD.Noise.LatticeTiling, PD.Noise.Perlin>();
            var hash = PD.SmallXXHash4.Seed(7);
            PD.Noise.Sample4 first = noise.GetNoise4(Points, hash, 4);
            PD.Noise.Sample4 repeated = noise.GetNoise4(Points + new float4x3(1f, -2f, 3f), hash, 4);
            AssertNear(repeated.v, first.v, 0.00002f);
            AssertNear(repeated.dx, first.dx, 0.00004f);
            AssertNear(repeated.dy, first.dy, 0.00004f);
            AssertNear(repeated.dz, first.dz, 0.00004f);
        }

        [Test]
        public void PS03_傾きを加えても前シリーズの三次元の値を保つ()
        {
            var hash = PD.SmallXXHash4.Seed(7);
            var previousHash = PN.SmallXXHash4.Seed(7);
            AssertNear(new PD.Noise.Lattice3D<PD.Noise.LatticeNormal, PD.Noise.Value>().GetNoise4(Points, hash, 3).v,
                new PN.Noise.Lattice3D<PN.Noise.LatticeNormal, PN.Noise.Value>().GetNoise4(Points, previousHash, 3));
            AssertNear(new PD.Noise.Lattice3D<PD.Noise.LatticeNormal, PD.Noise.Perlin>().GetNoise4(Points, hash, 3).v,
                new PN.Noise.Lattice3D<PN.Noise.LatticeNormal, PN.Noise.Perlin>().GetNoise4(Points, previousHash, 3));
        }

        [Test]
        public void PS03_境目の頂点も自分の傾きから上向きの単位法線を持つ()
        {
            PD.Noise.Settings settings = PD.Noise.Settings.Default;
            settings.frequency = 3;
            var domain = new PD.SpaceTRS { scale = new float3(1f) };
            Mesh mesh = PD.ProceduralSurface.Build(9, settings, domain, 0.4f);
            try
            {
                Vector3[] vertices = mesh.vertices;
                Vector3[] normals = mesh.normals;
                for (int i = 0; i < vertices.Length; i++)
                {
                    var point = new float3(vertices[i].x, 0f, vertices[i].z);
                    PD.Noise.Sample4 sample = new PD.Noise.Lattice2D<PD.Noise.LatticeNormal, PD.Noise.Perlin>()
                        .GetNoise4(new float4x3(point.x, 0f, point.z), PD.SmallXXHash4.Seed(settings.seed), settings.frequency);
                    Vector3 expected = new Vector3(-0.4f * sample.dx.x, 1f, -0.4f * sample.dz.x).normalized;
                    Assert.That(Vector3.Distance(normals[i], expected), Is.LessThan(0.00003f));
                    Assert.That(normals[i].y, Is.GreaterThan(0f));
                    Assert.That(normals[i].magnitude, Is.EqualTo(1f).Within(0.00002f));
                }
            }
            finally { Object.DestroyImmediate(mesh); }
        }
    }
}
