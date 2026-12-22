using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using SE = CSharpLearnJa.PseudorandomSurfaces.SphericalElevation;
using SF = CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow;
using VD = CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives;

namespace UnityVerify
{
    public class ボロノイの傾きテスト
    {
        static readonly float4x3 Points = new float4x3(
            new float4(0.137f, -0.213f, 0.371f, 1.173f),
            new float4(0.293f, 0.419f, -0.157f, 0.613f),
            new float4(-0.347f, 0.163f, 0.521f, -0.729f));

        static void AssertNear(float4 actual, float4 expected, float tolerance = 0.00001f)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(tolerance));
        }

        static void AssertDerivatives(VD.Noise.INoise noise)
        {
            const float step = 0.0001f;
            var hash = VD.SmallXXHash4.Seed(7);
            VD.Noise.Sample4 sample = noise.GetNoise4(Points, hash, 2);
            for (int axis = 0; axis < 3; axis++)
            {
                float4x3 before = Points, after = Points;
                before[axis] -= step;
                after[axis] += step;
                float4 difference = (noise.GetNoise4(after, hash, 2).v -
                    noise.GetNoise4(before, hash, 2).v) / (2f * step);
                float4 analytical = axis == 0 ? sample.dx : axis == 1 ? sample.dy : sample.dz;
                Assert.That(math.cmax(math.abs(analytical - difference)), Is.LessThan(0.008f),
                    noise.GetType() + " axis=" + axis);
            }
        }

        static void AssertDistanceVariants<D>() where D : struct, VD.Noise.IVoronoiDistance
        {
            AssertDerivatives(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, D, VD.Noise.F1>());
            AssertDerivatives(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, D, VD.Noise.F2>());
            AssertDerivatives(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, D, VD.Noise.F2MinusF1>());
            AssertDerivatives(new VD.Noise.Voronoi2D<VD.Noise.LatticeNormal, D, VD.Noise.F1>());
            AssertDerivatives(new VD.Noise.Voronoi2D<VD.Noise.LatticeNormal, D, VD.Noise.F2>());
            AssertDerivatives(new VD.Noise.Voronoi2D<VD.Noise.LatticeNormal, D, VD.Noise.F2MinusF1>());
            AssertDerivatives(new VD.Noise.Voronoi3D<VD.Noise.LatticeNormal, D, VD.Noise.F1>());
            AssertDerivatives(new VD.Noise.Voronoi3D<VD.Noise.LatticeNormal, D, VD.Noise.F2>());
            AssertDerivatives(new VD.Noise.Voronoi3D<VD.Noise.LatticeNormal, D, VD.Noise.F2MinusF1>());
        }

        [Test]
        public void PS04_直線距離の一番目と二番目と差の傾きが全次元で差分と一致する()
        {
            AssertDistanceVariants<VD.Noise.Worley>();
        }

        [Test]
        public void PS04_最大の座標差を使う距離の傾きが全次元で差分と一致する()
        {
            AssertDistanceVariants<VD.Noise.Chebyshev>();
        }

        [Test]
        public void PS04_二種類の丸めた最小距離の傾きが全次元で差分と一致する()
        {
            AssertDerivatives(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F1>());
            AssertDerivatives(new VD.Noise.Voronoi2D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F1>());
            AssertDerivatives(new VD.Noise.Voronoi3D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F1>());
            AssertDerivatives(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F2>());
            AssertDerivatives(new VD.Noise.Voronoi2D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F2>());
            AssertDerivatives(new VD.Noise.Voronoi3D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F2>());
        }

        [Test]
        public void PS04_図解の同距離の山は二種類の式で丸まる()
        {
            float x = (-1f + 135f / 255f + 131f / 255f) / 2f;
            var points = new float4x3(x, 0f, 0f);
            var hash = VD.SmallXXHash4.Seed(0);
            AssertNear(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, VD.Noise.Worley, VD.Noise.F1>()
                .GetNoise4(points, hash, 1).v, 0.4921568627f);
            AssertNear(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F1>()
                .GetNoise4(points, hash, 1).v, 0.3851818638f);
            AssertNear(new VD.Noise.Voronoi1D<VD.Noise.LatticeNormal, VD.Noise.SmoothWorley, VD.Noise.F2>()
                .GetNoise4(points, hash, 1).v, 0.3951814319f);
        }

        [Test]
        public void PS04_同じ距離の二点をつなぐと傾きは二つの平均になる()
        {
            var elevation = new VD.Noise.SmoothWorley();
            VD.Noise.VoronoiData elevationData = elevation.UpdateVoronoiData(elevation.InitialData, new VD.Noise.Sample4 { v = 0.5f, dx = 1f, dy = -0.2f });
            elevationData = elevation.UpdateVoronoiData(elevationData, new VD.Noise.Sample4 { v = 0.5f, dx = -1f, dz = 0.4f });
            AssertNear(elevationData.b.v, 0.4375f);
            AssertNear(elevationData.b.dx, 0f);
            AssertNear(elevationData.b.dy, -0.1f);
            AssertNear(elevationData.b.dz, 0.2f);

            var spherical = new SE.Noise.SmoothWorley();
            SE.Noise.VoronoiData sphericalData = spherical.UpdateVoronoiData(spherical.InitialData, new SE.Noise.Sample4 { v = 0.5f, dx = 1f, dy = -0.2f });
            sphericalData = spherical.UpdateVoronoiData(sphericalData, new SE.Noise.Sample4 { v = 0.5f, dx = -1f, dz = 0.4f });
            AssertNear(sphericalData.b.v, 0.4375f);
            AssertNear(sphericalData.b.dx, 0f);
            AssertNear(sphericalData.b.dy, -0.1f);
            AssertNear(sphericalData.b.dz, 0.2f);

            var flow = new SF.Noise.SmoothWorley();
            SF.Noise.VoronoiData flowData = flow.UpdateVoronoiData(flow.InitialData, new SF.Noise.Sample4 { v = 0.5f, dx = 1f, dy = -0.2f });
            flowData = flow.UpdateVoronoiData(flowData, new SF.Noise.Sample4 { v = 0.5f, dx = -1f, dz = 0.4f });
            AssertNear(flowData.b.v, 0.4375f);
            AssertNear(flowData.b.dx, 0f);
            AssertNear(flowData.b.dy, -0.1f);
            AssertNear(flowData.b.dz, 0.2f);
        }

        [Test]
        public void PS04_距離の傾きは図解の三対四の向きになり距離零でも有限になる()
        {
            var worley = new VD.Noise.Worley();
            VD.Noise.VoronoiData data = worley.UpdateVoronoiData(worley.InitialData, worley.GetDistance(-0.3f, -0.4f));
            VD.Noise.Sample4 sample = worley.Finalize2D(data).a;
            AssertNear(sample.v, 0.5f);
            AssertNear(sample.dx, 0.6f);
            AssertNear(sample.dz, 0.8f);
            VD.Noise.Sample4 box = new VD.Noise.Chebyshev().GetDistance(-0.3f, -0.4f);
            AssertNear(box.v, 0.4f);
            AssertNear(box.dx, 0f);
            AssertNear(box.dz, 1f);
            data = worley.UpdateVoronoiData(worley.InitialData, worley.GetDistance(0f, 0f));
            sample = worley.Finalize2D(data).a;
            AssertNear(sample.v, 0f);
            Assert.That(math.all(math.isfinite(sample.dx) & math.isfinite(sample.dz)), Is.True);
        }

        [Test]
        public void PS04_持ち上げたボロノイの面は有限な単位法線と全頂点を含む境界を持つ()
        {
            var domain = new VD.SpaceTRS { scale = new float3(1f), rotation = new float3(23f, 31f, -11f) };
            Mesh mesh = VD.ProceduralSurface.Build(13, VD.Noise.Settings.Default, domain, -0.4f,
                VD.NoiseType.VoronoiWorleySmoothPoly, 3);
            try
            {
                Bounds bounds = mesh.bounds;
                bounds.Expand(0.00001f);
                foreach (Vector3 vertex in mesh.vertices)
                    Assert.That(bounds.Contains(vertex), Is.True, vertex.ToString());
                foreach (Vector3 normal in mesh.normals)
                {
                    Assert.That(normal.magnitude, Is.EqualTo(1f).Within(0.00002f));
                    Assert.That(normal.y, Is.GreaterThan(0f));
                }
            }
            finally { Object.DestroyImmediate(mesh); }
        }
    }
}
