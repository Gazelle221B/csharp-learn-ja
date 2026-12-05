using System.Collections;
using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.TestTools;
using SF = CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow;

namespace UnityVerify
{
    public class 面を流れる粒子テスト
    {
        static readonly SF.SpaceTRS Domain = new SF.SpaceTRS { scale = 1f };

        static void AssertNear(float3 actual, float3 expected, float tolerance = 0.00001f)
        {
            Assert.That(math.distance(actual, expected), Is.LessThan(tolerance));
        }

        static float3 First(float4x3 value) => new float3(value.c0.x, value.c1.x, value.c2.x);

        [Test]
        public void PS06_図の平面の高さと下り坂と渦の数値が一致する()
        {
            var p = new float4x3(0.1f, 0.3f, 0.2f);
            var sample = new SF.Noise.Sample4 { v = 0.2f, dx = 0.3f, dz = 0.4f };
            var downhill = SF.FlowJob<SF.Noise.Simplex3D<SF.Noise.Simplex>>.ApplyNoise(p, sample, true, false);
            var curl = SF.FlowJob<SF.Noise.Simplex3D<SF.Noise.Simplex>>.ApplyNoise(p, sample, true, true);
            AssertNear(First(downhill.Positions), new float3(0.1f, 0.25f, 0.2f));
            AssertNear(First(downhill.Velocities), new float3(-0.3f, 0f, -0.4f));
            AssertNear(First(curl.Velocities), new float3(0.4f, 0f, -0.3f));
            Assert.That(math.length(First(curl.Velocities)), Is.EqualTo(0.5f).Within(0.00001f));
        }

        [Test]
        public void PS06_図の球では粒の浮き幅を傾きの割り算に含めない()
        {
            var p = new float4x3(0f, 1f, 0f);
            var sample = new SF.Noise.Sample4 { v = 0.2f, dx = 0.3f, dy = 0.6f, dz = 0.4f };
            var downhill = SF.FlowJob<SF.Noise.Simplex3D<SF.Noise.Simplex>>.ApplyNoise(p, sample, false, false);
            var curl = SF.FlowJob<SF.Noise.Simplex3D<SF.Noise.Simplex>>.ApplyNoise(p, sample, false, true);
            AssertNear(First(downhill.Positions), new float3(0f, 1.25f, 0f));
            AssertNear(First(downhill.Velocities), new float3(-0.25f, 0f, -1f / 3f));
            AssertNear(First(curl.Velocities), new float3(1f / 3f, 0f, -0.25f));
            sample = new SF.Noise.Sample4 { v = 0.25f, dx = 0.375f, dy = 0.75f, dz = 0.5f };
            curl = SF.FlowJob<SF.Noise.Simplex3D<SF.Noise.Simplex>>.ApplyNoise(p, sample, false, true);
            AssertNear(First(curl.Positions), new float3(0f, 1.3f, 0f));
            AssertNear(First(curl.Velocities), new float3(0.4f, 0f, -0.3f));
        }

        [Test]
        public void PS06_回転したノイズの渦は高さの差分と直角で下り坂は負方向になる()
        {
            var settings = SF.Noise.Settings.Default;
            settings.frequency = 2;
            settings.octaves = 3;
            var domain = new SF.SpaceTRS { scale = new float3(1.2f, 0.8f, 0.7f), rotation = new float3(12f, 23f, -9f) };
            float3 p = new float3(0.137f, 0f, -0.247f);
            var sample = SF.ProceduralSurface.Evaluate(p, settings, domain, 0.3f, SF.NoiseType.Simplex, 3);
            const float step = 0.0001f;
            float dx = (SF.ProceduralSurface.Evaluate(p + new float3(step, 0, 0), settings, domain, 0.3f, SF.NoiseType.Simplex, 3).v.x
                - SF.ProceduralSurface.Evaluate(p - new float3(step, 0, 0), settings, domain, 0.3f, SF.NoiseType.Simplex, 3).v.x) / (2f * step);
            float dz = (SF.ProceduralSurface.Evaluate(p + new float3(0, 0, step), settings, domain, 0.3f, SF.NoiseType.Simplex, 3).v.x
                - SF.ProceduralSurface.Evaluate(p - new float3(0, 0, step), settings, domain, 0.3f, SF.NoiseType.Simplex, 3).v.x) / (2f * step);
            var downhill = SF.FlowJob<SF.Noise.Simplex3D<SF.Noise.Simplex>>.ApplyNoise(new float4x3(p.x, p.y, p.z), sample, true, false);
            var curl = SF.FlowJob<SF.Noise.Simplex3D<SF.Noise.Simplex>>.ApplyNoise(new float4x3(p.x, p.y, p.z), sample, true, true);
            float3 slope = new float3(dx, 0f, dz);
            Assert.That(math.length(slope), Is.GreaterThan(0.02f));
            Assert.That(math.abs(math.dot(First(curl.Velocities), slope)), Is.LessThan(0.005f));
            Assert.That(math.dot(First(downhill.Velocities), slope), Is.LessThan(-0.0001f));
        }

        [UnityTest]
        public IEnumerator PS06_実際のジョブが五粒目まで面に戻し速度を設定する()
        {
            var go = new GameObject("five-particle flow");
            try
            {
                var surface = go.AddComponent<SF.ProceduralSurface>();
                surface.Resolution = 4;
                surface.Type = SF.NoiseType.Simplex;
                surface.Dimensions = 3;
                surface.Displacement = 0.3f;
                surface.NoiseSettings = SF.Noise.Settings.Default;
                surface.NoiseSettings.frequency = 2;
                surface.Flow = SF.FlowMode.Downhill;
                surface.GenerateMesh();
                var system = surface.FlowSystem;
                var main = system.main;
                main.maxParticles = 5;
                main.simulationSpeed = 0.01f;
                var emission = system.emission;
                emission.enabled = false;
                surface.UpdateFlow();
                var particles = new ParticleSystem.Particle[5];
                for (int i = 0; i < particles.Length; i++)
                    particles[i] = new ParticleSystem.Particle
                    {
                        position = new Vector3(-0.3f + i * 0.13f, 9f, 0.17f),
                        velocity = Vector3.zero, startLifetime = 100f, remainingLifetime = 100f,
                        randomSeed = (uint)i + 1
                    };
                system.SetParticles(particles, particles.Length);
                // Unityが粒を動かした後、実際のコールバックからジョブを予約させます。
                yield return null;
                yield return null;
                Assert.That(system.GetParticles(particles), Is.EqualTo(5));
                for (int i = 0; i < particles.Length; i++)
                {
                    Assert.That(particles[i].randomSeed, Is.EqualTo((uint)i + 1));
                    var point = new float3(particles[i].position.x, 0f, particles[i].position.z);
                    var sample = SF.ProceduralSurface.Evaluate(point, surface.NoiseSettings, Domain, 0.3f, SF.NoiseType.Simplex, 3);
                    Assert.That(particles[i].position.y, Is.EqualTo(sample.v.x + 0.05f).Within(0.00002f), "particle " + i);
                    AssertNear(particles[i].velocity, new float3(-sample.dx.x, 0f, -sample.dz.x), 0.00002f);
                }
            }
            finally { Object.DestroyImmediate(go); }
        }

        [UnityTest]
        public IEnumerator PS06_平面から出た粒を終了し境界上の粒を残す()
        {
            var go = new GameObject("flow boundary");
            try
            {
                var surface = go.AddComponent<SF.ProceduralSurface>();
                surface.Resolution = 4;
                surface.Type = SF.NoiseType.Simplex;
                surface.Dimensions = 3;
                // 速度を0に固定し、0.5の境界そのものを確かめます。
                surface.Displacement = 0f;
                surface.Flow = SF.FlowMode.Curl;
                surface.GenerateMesh();
                var system = surface.FlowSystem;
                var emission = system.emission;
                emission.enabled = false;
                surface.UpdateFlow();
                var particles = new[]
                {
                    new ParticleSystem.Particle { position = new Vector3(0.501f, 0, 0), startLifetime = 100, remainingLifetime = 100, randomSeed = 1 },
                    new ParticleSystem.Particle { position = new Vector3(0.5f, 0, 0), startLifetime = 100, remainingLifetime = 100, randomSeed = 2 }
                };
                system.SetParticles(particles, 2);
                yield return null;
                yield return null;
                int count = system.GetParticles(particles);
                Assert.That(count, Is.InRange(1, 2));
                bool boundarySurvived = false;
                for (int i = 0; i < count; i++)
                {
                    if (particles[i].randomSeed == 1)
                        Assert.That(particles[i].remainingLifetime, Is.LessThanOrEqualTo(0f));
                    else
                    {
                        Assert.That(particles[i].randomSeed, Is.EqualTo(2u));
                        Assert.That(particles[i].remainingLifetime, Is.GreaterThan(0f));
                        Assert.That(particles[i].position.x, Is.EqualTo(0.5f));
                        Assert.That(particles[i].position.y, Is.EqualTo(0.05f).Within(0.00001f));
                        boundarySurvived = true;
                    }
                }
                Assert.That(boundarySurvived, Is.True);
            }
            finally { Object.DestroyImmediate(go); }
        }

        [Test]
        public void PS06_形の切り替えと停止が粒子設定に反映される()
        {
            var go = new GameObject("flow component");
            try
            {
                var surface = go.AddComponent<SF.ProceduralSurface>();
                surface.ConfigureParticles();
                surface.Flow = SF.FlowMode.Curl;
                surface.Shape = SF.MeshType.SharedSquareGrid;
                surface.UpdateFlow();
                Assert.That(surface.FlowSystem.shape.shapeType, Is.EqualTo(ParticleSystemShapeType.Rectangle));
                Assert.That(surface.FlowSystem.main.simulationSpace, Is.EqualTo(ParticleSystemSimulationSpace.Local));
                Assert.That(surface.FlowSystem.main.startSize.constant, Is.EqualTo(0.1f));
                Assert.That(surface.FlowSystem.isPlaying, Is.True);
                surface.Shape = SF.MeshType.GeoIcosphere;
                surface.UpdateFlow();
                Assert.That(surface.FlowSystem.shape.shapeType, Is.EqualTo(ParticleSystemShapeType.Sphere));
                var renderer = surface.FlowSystem.GetComponent<ParticleSystemRenderer>();
                Assert.That(renderer.sharedMaterial.shader.name, Is.EqualTo("CSharpLearn/PseudorandomSurfaces/SurfaceFlow/Particles"));
                surface.Flow = SF.FlowMode.Off;
                surface.UpdateFlow();
                Assert.That(surface.FlowSystem.isPlaying, Is.False);
                Assert.That(surface.FlowSystem.particleCount, Is.Zero);
            }
            finally { Object.DestroyImmediate(go); }
        }
    }
}
