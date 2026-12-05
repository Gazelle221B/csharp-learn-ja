using System;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;
using CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow.Meshes;
using static CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow.Noise;

namespace CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow
{
    public enum NoiseType { Perlin, PerlinSmoothTurbulence, PerlinValue, Simplex, SimplexSmoothTurbulence, SimplexValue, VoronoiWorleyF1, VoronoiWorleyF2, VoronoiWorleyF2MinusF1, VoronoiWorleySmoothExp, VoronoiWorleySmoothPoly, VoronoiChebyshevF1, VoronoiChebyshevF2, VoronoiChebyshevF2MinusF1 }
    public enum MeshType { SquareGrid, SharedSquareGrid, SharedTriangleGrid, FlatHexagonGrid, PointyHexagonGrid, CubeSphere, SharedCubeSphere, Icosphere, GeoIcosphere, Octasphere, GeoOctasphere, UVSphere }

    public enum FlowMode { Off, Curl, Downhill }

    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer), typeof(ParticleSystem))]
    public class ProceduralSurface : MonoBehaviour
    {
        [Range(1, 50)] public int Resolution = 32;
        public Noise.Settings NoiseSettings = Noise.Settings.Default;
        public SpaceTRS Domain = new SpaceTRS { scale = 1f };
        [Range(-1f, 1f)] public float Displacement = 0.5f;
        public NoiseType Type = NoiseType.Perlin;
        [Range(1, 3)] public int Dimensions = 2;
        public MeshType Shape = MeshType.SharedSquareGrid;
        public bool RecalculateNormals = false;
        public bool RecalculateTangents = false;
        public FlowMode Flow = FlowMode.Off;
        public Material ParticleMaterial;
        ParticleSystem flowSystem;
        Material particleMaterial;
        bool meshDirty = true;
        public ParticleSystem FlowSystem => flowSystem;
        Mesh mesh;
        public Mesh Mesh => mesh;
        public bool IsPlane => Shape < MeshType.CubeSphere;
        MaterialPropertyBlock materialProperties;
        static readonly int IsPlaneId = Shader.PropertyToID("_IsPlane");

        static readonly MeshJobScheduleDelegate[] meshJobs =
        {
            MeshJob<SquareGrid, SingleStream>.ScheduleParallel,
            MeshJob<SharedSquareGrid, SingleStream>.ScheduleParallel,
            MeshJob<SharedTriangleGrid, SingleStream>.ScheduleParallel,
            MeshJob<FlatHexagonGrid, SingleStream>.ScheduleParallel,
            MeshJob<PointyHexagonGrid, SingleStream>.ScheduleParallel,
            MeshJob<CubeSphere, SingleStream>.ScheduleParallel,
            MeshJob<SharedCubeSphere, SingleStream>.ScheduleParallel,
            MeshJob<Icosphere, SingleStream>.ScheduleParallel,
            MeshJob<GeoIcosphere, SingleStream>.ScheduleParallel,
            MeshJob<Octasphere, SingleStream>.ScheduleParallel,
            MeshJob<GeoOctasphere, SingleStream>.ScheduleParallel,
            MeshJob<UVSphere, SingleStream>.ScheduleParallel,
        };

        static readonly SurfaceJobScheduleDelegate[,] surfaceJobs =
        {
            { SurfaceJob<Lattice1D<LatticeNormal, Perlin>>.ScheduleParallel, SurfaceJob<Lattice2D<LatticeNormal, Perlin>>.ScheduleParallel, SurfaceJob<Lattice3D<LatticeNormal, Perlin>>.ScheduleParallel },
            { SurfaceJob<Lattice1D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>.ScheduleParallel, SurfaceJob<Lattice2D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>.ScheduleParallel, SurfaceJob<Lattice3D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>.ScheduleParallel },
            { SurfaceJob<Lattice1D<LatticeNormal, Value>>.ScheduleParallel, SurfaceJob<Lattice2D<LatticeNormal, Value>>.ScheduleParallel, SurfaceJob<Lattice3D<LatticeNormal, Value>>.ScheduleParallel },
            { SurfaceJob<Simplex1D<Simplex>>.ScheduleParallel, SurfaceJob<Simplex2D<Simplex>>.ScheduleParallel, SurfaceJob<Simplex3D<Simplex>>.ScheduleParallel },
            { SurfaceJob<Simplex1D<Smoothstep<Turbulence<Simplex>>>>.ScheduleParallel, SurfaceJob<Simplex2D<Smoothstep<Turbulence<Simplex>>>>.ScheduleParallel, SurfaceJob<Simplex3D<Smoothstep<Turbulence<Simplex>>>>.ScheduleParallel },
            { SurfaceJob<Simplex1D<Value>>.ScheduleParallel, SurfaceJob<Simplex2D<Value>>.ScheduleParallel, SurfaceJob<Simplex3D<Value>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, Worley, F1>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, Worley, F1>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, Worley, F1>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, Worley, F2>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, Worley, F2>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, Worley, F2>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, Worley, F2MinusF1>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, Worley, F2MinusF1>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, Worley, F2MinusF1>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, SmoothWorley, F1>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, SmoothWorley, F1>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, SmoothWorley, F1>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, SmoothWorley, F2>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, SmoothWorley, F2>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, SmoothWorley, F2>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, Chebyshev, F1>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, Chebyshev, F1>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, Chebyshev, F1>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, Chebyshev, F2>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, Chebyshev, F2>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, Chebyshev, F2>>.ScheduleParallel },
            { SurfaceJob<Voronoi1D<LatticeNormal, Chebyshev, F2MinusF1>>.ScheduleParallel, SurfaceJob<Voronoi2D<LatticeNormal, Chebyshev, F2MinusF1>>.ScheduleParallel, SurfaceJob<Voronoi3D<LatticeNormal, Chebyshev, F2MinusF1>>.ScheduleParallel },
        };

        static readonly FlowJobScheduleDelegate[,] flowJobs =
        {
            { FlowJob<Lattice1D<LatticeNormal, Perlin>>.ScheduleParallel, FlowJob<Lattice2D<LatticeNormal, Perlin>>.ScheduleParallel, FlowJob<Lattice3D<LatticeNormal, Perlin>>.ScheduleParallel },
            { FlowJob<Lattice1D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>.ScheduleParallel, FlowJob<Lattice2D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>.ScheduleParallel, FlowJob<Lattice3D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>.ScheduleParallel },
            { FlowJob<Lattice1D<LatticeNormal, Value>>.ScheduleParallel, FlowJob<Lattice2D<LatticeNormal, Value>>.ScheduleParallel, FlowJob<Lattice3D<LatticeNormal, Value>>.ScheduleParallel },
            { FlowJob<Simplex1D<Simplex>>.ScheduleParallel, FlowJob<Simplex2D<Simplex>>.ScheduleParallel, FlowJob<Simplex3D<Simplex>>.ScheduleParallel },
            { FlowJob<Simplex1D<Smoothstep<Turbulence<Simplex>>>>.ScheduleParallel, FlowJob<Simplex2D<Smoothstep<Turbulence<Simplex>>>>.ScheduleParallel, FlowJob<Simplex3D<Smoothstep<Turbulence<Simplex>>>>.ScheduleParallel },
            { FlowJob<Simplex1D<Value>>.ScheduleParallel, FlowJob<Simplex2D<Value>>.ScheduleParallel, FlowJob<Simplex3D<Value>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, Worley, F1>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, Worley, F1>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, Worley, F1>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, Worley, F2>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, Worley, F2>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, Worley, F2>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, Worley, F2MinusF1>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, Worley, F2MinusF1>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, Worley, F2MinusF1>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, SmoothWorley, F1>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, SmoothWorley, F1>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, SmoothWorley, F1>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, SmoothWorley, F2>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, SmoothWorley, F2>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, SmoothWorley, F2>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, Chebyshev, F1>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, Chebyshev, F1>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, Chebyshev, F1>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, Chebyshev, F2>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, Chebyshev, F2>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, Chebyshev, F2>>.ScheduleParallel },
            { FlowJob<Voronoi1D<LatticeNormal, Chebyshev, F2MinusF1>>.ScheduleParallel, FlowJob<Voronoi2D<LatticeNormal, Chebyshev, F2MinusF1>>.ScheduleParallel, FlowJob<Voronoi3D<LatticeNormal, Chebyshev, F2MinusF1>>.ScheduleParallel },
        };

        delegate Sample4 SampleDelegate(float4x3 positions, Noise.Settings settings);
        static readonly SampleDelegate[,] samples =
        {
            { Noise.GetFractalNoise<Lattice1D<LatticeNormal, Perlin>>, Noise.GetFractalNoise<Lattice2D<LatticeNormal, Perlin>>, Noise.GetFractalNoise<Lattice3D<LatticeNormal, Perlin>> },
            { Noise.GetFractalNoise<Lattice1D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>, Noise.GetFractalNoise<Lattice2D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>>, Noise.GetFractalNoise<Lattice3D<LatticeNormal, Smoothstep<Turbulence<Perlin>>>> },
            { Noise.GetFractalNoise<Lattice1D<LatticeNormal, Value>>, Noise.GetFractalNoise<Lattice2D<LatticeNormal, Value>>, Noise.GetFractalNoise<Lattice3D<LatticeNormal, Value>> },
            { Noise.GetFractalNoise<Simplex1D<Simplex>>, Noise.GetFractalNoise<Simplex2D<Simplex>>, Noise.GetFractalNoise<Simplex3D<Simplex>> },
            { Noise.GetFractalNoise<Simplex1D<Smoothstep<Turbulence<Simplex>>>>, Noise.GetFractalNoise<Simplex2D<Smoothstep<Turbulence<Simplex>>>>, Noise.GetFractalNoise<Simplex3D<Smoothstep<Turbulence<Simplex>>>> },
            { Noise.GetFractalNoise<Simplex1D<Value>>, Noise.GetFractalNoise<Simplex2D<Value>>, Noise.GetFractalNoise<Simplex3D<Value>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, Worley, F1>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, Worley, F1>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, Worley, F1>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, Worley, F2>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, Worley, F2>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, Worley, F2>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, Worley, F2MinusF1>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, Worley, F2MinusF1>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, Worley, F2MinusF1>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, SmoothWorley, F1>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, SmoothWorley, F1>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, SmoothWorley, F1>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, SmoothWorley, F2>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, SmoothWorley, F2>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, SmoothWorley, F2>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, Chebyshev, F1>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, Chebyshev, F1>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, Chebyshev, F1>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, Chebyshev, F2>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, Chebyshev, F2>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, Chebyshev, F2>> },
            { Noise.GetFractalNoise<Voronoi1D<LatticeNormal, Chebyshev, F2MinusF1>>, Noise.GetFractalNoise<Voronoi2D<LatticeNormal, Chebyshev, F2MinusF1>>, Noise.GetFractalNoise<Voronoi3D<LatticeNormal, Chebyshev, F2MinusF1>> },
        };

        public static Mesh Build(int resolution, Noise.Settings settings, SpaceTRS domain,
            float displacement = 0.5f, NoiseType noiseType = NoiseType.Perlin,
            int dimensions = 2, bool recalculateNormals = false,
            bool recalculateTangents = false, MeshType meshType = MeshType.SharedSquareGrid)
        {
            if (resolution < 1 || resolution > 50)
                throw new ArgumentOutOfRangeException(nameof(resolution));
            Validate(settings, domain, displacement, noiseType, dimensions);
            if ((uint)meshType >= meshJobs.Length)
                throw new ArgumentOutOfRangeException(nameof(meshType));
            var result = new Mesh { name = "SurfaceFlow " + meshType };
            Mesh.MeshDataArray data = Mesh.AllocateWritableMeshData(1);
            try
            {
                var dependency = meshJobs[(int)meshType](result, data[0], resolution, default, displacement);
                surfaceJobs[(int)noiseType, dimensions - 1](
                    data[0], resolution, settings, domain, displacement,
                    meshType < MeshType.CubeSphere, dependency).Complete();
            }
            catch
            {
                data.Dispose();
                if (Application.isPlaying) Destroy(result);
                else DestroyImmediate(result);
                throw;
            }
            Mesh.ApplyAndDisposeWritableMeshData(data, result, MeshUpdateFlags.DontRecalculateBounds);
            if (recalculateNormals) result.RecalculateNormals();
            if (recalculateTangents) result.RecalculateTangents();
            return result;
        }

        public static Noise.Sample4 Evaluate(float3 position, Noise.Settings settings, SpaceTRS domain,
            float displacement, NoiseType noiseType = NoiseType.Perlin, int dimensions = 2)
        {
            Validate(settings, domain, displacement, noiseType, dimensions);
            float3x4 m = domain.Matrix;
            float3 p = m.c0 * position.x + m.c1 * position.y + m.c2 * position.z + m.c3;
            var value = samples[(int)noiseType, dimensions - 1](
                new float4x3(p.x, p.y, p.z), settings) * displacement;
            float3x3 derivative = domain.DerivativeMatrix;
            float4x3 d = derivative.TransformVectors(value.Derivatives);
            value.dx = d.c0;
            value.dy = d.c1;
            value.dz = d.c2;
            return value;
        }

        static void Validate(Noise.Settings settings, SpaceTRS domain,
            float displacement, NoiseType type, int dimensions)
        {
            if (settings.frequency < 1 ||
                settings.octaves < 1 || settings.octaves > 6 ||
                settings.lacunarity < 2 || settings.lacunarity > 4 ||
                !float.IsFinite(settings.persistence) || settings.persistence < 0f || settings.persistence > 1f)
                throw new ArgumentOutOfRangeException(nameof(settings));
            if (!math.all(math.isfinite(domain.translation)) ||
                !math.all(math.isfinite(domain.rotation)) || !math.all(math.isfinite(domain.scale)))
                throw new ArgumentOutOfRangeException(nameof(domain));
            if (!float.IsFinite(displacement) || math.abs(displacement) > 1f)
                throw new ArgumentOutOfRangeException(nameof(displacement));
            if ((uint)type >= surfaceJobs.GetLength(0))
                throw new ArgumentOutOfRangeException(nameof(type));
            if (dimensions < 1 || dimensions > 3)
                throw new ArgumentOutOfRangeException(nameof(dimensions));
        }

        void Awake() => ConfigureParticles();
        void OnValidate() => meshDirty = true;
        void Update()
        {
            if (meshDirty) GenerateMesh();
            UpdateFlow();
        }

        public void ConfigureParticles()
        {
            flowSystem = GetComponent<ParticleSystem>();
            flowSystem.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = flowSystem.main;
            main.playOnAwake = false;
            main.simulationSpace = ParticleSystemSimulationSpace.Local;
            main.startLifetime = new ParticleSystem.MinMaxCurve(2f, 5f);
            main.startSpeed = 0f;
            main.startSize = 0.1f;
            main.maxParticles = 1000;
            main.cullingMode = ParticleSystemCullingMode.AlwaysSimulate;
            var emission = flowSystem.emission;
            emission.enabled = true;
            emission.rateOverTime = 1000000f;
            var color = flowSystem.colorOverLifetime;
            color.enabled = true;
            var gradient = new Gradient();
            gradient.SetKeys(new[] { new GradientColorKey(Color.white, 0f), new GradientColorKey(Color.white, 1f) },
                new[] { new GradientAlphaKey(0f, 0f), new GradientAlphaKey(1f, 0.15f),
                    new GradientAlphaKey(1f, 0.85f), new GradientAlphaKey(0f, 1f) });
            color.color = gradient;
            var size = flowSystem.sizeOverLifetime;
            size.enabled = true;
            size.size = new ParticleSystem.MinMaxCurve(1f, new AnimationCurve(
                new Keyframe(0f, 0.5f), new Keyframe(0.25f, 1f), new Keyframe(1f, 0.5f)));
            var renderer = GetComponent<ParticleSystemRenderer>();
            renderer.renderMode = ParticleSystemRenderMode.Billboard;
            if (!ParticleMaterial && !particleMaterial)
                particleMaterial = new Material(Shader.Find("CSharpLearn/PseudorandomSurfaces/SurfaceFlow/Particles"));
            renderer.sharedMaterial = ParticleMaterial ? ParticleMaterial : particleMaterial;
        }

        public void UpdateFlow()
        {
            if (!flowSystem) ConfigureParticles();
            if (Flow == FlowMode.Off)
            {
                flowSystem.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
                return;
            }
            var shape = flowSystem.shape;
            shape.enabled = true;
            shape.shapeType = IsPlane ? ParticleSystemShapeType.Rectangle : ParticleSystemShapeType.Sphere;
            shape.rotation = IsPlane ? new Vector3(90f, 0f, 0f) : Vector3.zero;
            shape.radius = 1f;
            shape.radiusThickness = 0f;
            shape.randomDirectionAmount = 0f;
            flowSystem.Play();
        }

        void OnParticleUpdateJobScheduled()
        {
            if (Flow == FlowMode.Off || !flowSystem) return;
            flowJobs[(int)Type, Dimensions - 1](flowSystem, NoiseSettings, Domain,
                Displacement, IsPlane, Flow == FlowMode.Curl);
        }

        public void GenerateMesh()
        {
            Mesh replacement = Build(Resolution, NoiseSettings, Domain, Displacement,
                Type, Dimensions, RecalculateNormals, RecalculateTangents, Shape);
            ReleaseMesh();
            mesh = replacement;
            GetComponent<MeshFilter>().sharedMesh = mesh;
            materialProperties ??= new MaterialPropertyBlock();
            MeshRenderer renderer = GetComponent<MeshRenderer>();
            renderer.GetPropertyBlock(materialProperties);
            materialProperties.SetFloat(IsPlaneId, IsPlane ? 1f : 0f);
            renderer.SetPropertyBlock(materialProperties);
            meshDirty = false;
        }

        void OnDestroy()
        {
            ReleaseMesh();
            if (!particleMaterial) return;
            if (Application.isPlaying) Destroy(particleMaterial);
            else DestroyImmediate(particleMaterial);
        }
        void ReleaseMesh()
        {
            if (!mesh) return;
            if (Application.isPlaying) Destroy(mesh);
            else DestroyImmediate(mesh);
            mesh = null;
        }
    }
}
