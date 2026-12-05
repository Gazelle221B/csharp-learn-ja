using NUnit.Framework;
using Unity.Collections;
using Unity.Mathematics;
using UnityEngine;
using CSharpLearnJa.PseudorandomNoise.HashingSpace;
using static Unity.Mathematics.math;

namespace UnityVerify
{
    public class PseudorandomNoiseSpaceTests
    {
        [Test]
        public void PN02_負の座標はゼロへ丸めず下の格子へ入る()
        {
            var domain = new SpaceTRS { scale = new float3(1f) };
            Assert.That(HashVisualization.HashPosition(new float3(-0.1f, 0f, 0f), 0, domain),
                Is.EqualTo((uint)SmallXXHash.Seed(0).Eat(-1).Eat(0).Eat(0)));
            Assert.That(HashVisualization.HashPosition(new float3(-0.1f, 0f, 0f), 0, domain),
                Is.Not.EqualTo(HashVisualization.HashPosition(Unity.Mathematics.float3.zero, 0, domain)));
        }

        [Test]
        public void PN02_四つのハッシュは独立した既知値になる()
        {
            uint4 actual = SmallXXHash4.Seed(new int4(0, 0, 0, 42))
                .Eat(new int4(0, -1, 1, 1)).Eat(new int4(0, 0, 2, 2))
                .Eat(new int4(0, 0, 3, 3));
            Assert.That(actual, Is.EqualTo(new uint4(2200658740u, 52927121u, 3414603688u, 1854078280u)));
        }

        [Test]
        public void PN02_移動回転拡大をその順の座標で確かめる()
        {
            var domain = new SpaceTRS {
                translation = new float3(10f, 20f, 30f),
                rotation = new float3(0f, 90f, 0f), scale = new float3(2f, 3f, 4f)
            };
            float3 actual = mul(domain.Matrix, new float4(1f, 2f, 3f, 1f));
            Assert.That(distance(actual, new float3(22f, 26f, 28f)), Is.LessThan(0.00001f));
        }

        [Test]
        public void PN02_平面球輪の位置と法線が形の式に一致する()
        {
            var plane = default(Shapes.Plane).GetPoint4(0, 2f, 0.5f);
            Assert.That(transpose(plane.positions).c0, Is.EqualTo(new float3(-0.25f, 0f, -0.25f)));
            float3x4 sphere = transpose(default(Shapes.Sphere).GetPoint4(0, 2f, 0.5f).positions);
            Assert.That(distance(sphere.c0, new float3(-0.35355338f, -0.35355338f, 0f)),
                Is.LessThan(0.000001f));
            var torus = default(Shapes.Torus).GetPoint4(0, 2f, 0.5f);
            float3 position = transpose(torus.positions).c0;
            float3 normal = transpose(torus.normals).c0;
            Assert.That(distance(position, new float3(0.375f, 0.125f, 0f)), Is.LessThan(0.000001f));
            Assert.That(distance(normal, new float3(0f, 0.125f, 0f)), Is.LessThan(0.000001f));
        }

        [Test]
        public void PN02_非一様拡大の法線は逆行列の転置で直す()
        {
            using var positions = new NativeArray<float3x4>(1, Allocator.TempJob);
            using var normals = new NativeArray<float3x4>(1, Allocator.TempJob);
            float4x4 trs = Unity.Mathematics.float4x4.Scale(new float3(2f, 1f, 1f));
            Shapes.Job<Shapes.Sphere>.ScheduleParallel(positions, normals, 2, trs, default).Complete();
            float3 expected = normalize(new float3(-0.5f, -1f, 0f));
            Assert.That(distance(normals[0].c0, expected), Is.LessThan(0.000001f));
            Assert.That(abs(dot(normals[0].c0, new float3(2f, -1f, 0f))), Is.LessThan(0.000001f));
        }

        [Test]
        public void PN02_奇数解像度の最後の点までジョブで計算する()
        {
            var gameObject = new GameObject("HashingSpaceTest");
            try
            {
                var visualization = gameObject.AddComponent<HashVisualization>();
                var domain = new SpaceTRS { scale = new float3(8f) };
                visualization.Configure(null, null, 3, 17, Shape.Plane, domain, 0f);
                visualization.Refresh();
                Assert.That(visualization.SampleCount, Is.EqualTo(9));
                Assert.That(Vector3.Distance(visualization.GetPosition(8),
                    new Vector3(1f / 3f, 0f, 1f / 3f)), Is.LessThan(0.000001f));
                Assert.That(visualization.GetHash(8), Is.EqualTo(
                    HashVisualization.HashPosition(new float3(1f / 3f, 0f, 1f / 3f), 17, domain)));
                Assert.That(Vector3.Distance(visualization.GetNormal(8), Vector3.up),
                    Is.LessThan(0.000001f));
            }
            finally { Object.DestroyImmediate(gameObject); }
        }
    }
}
