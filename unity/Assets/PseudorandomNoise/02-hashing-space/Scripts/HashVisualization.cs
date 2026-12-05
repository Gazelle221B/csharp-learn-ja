using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomNoise.HashingSpace
{
    public sealed class HashVisualization : MonoBehaviour
    {
        [SerializeField] Mesh instanceMesh;
        [SerializeField] Material material;
        [SerializeField, Range(1, 512)] int resolution = 64;
        [SerializeField] int seed;
        [SerializeField] Shape shape;
        [SerializeField] SpaceTRS domain = new SpaceTRS { scale = new float3(8f) };
        [SerializeField, Range(-0.5f, 0.5f)] float displacement = 0.1f;
        [SerializeField, Range(0.1f, 10f)] float instanceScale = 2f;

        static readonly Shapes.ScheduleDelegate[] ShapeJobs = {
            Shapes.Job<Shapes.Plane>.ScheduleParallel,
            Shapes.Job<Shapes.Sphere>.ScheduleParallel,
            Shapes.Job<Shapes.Torus>.ScheduleParallel
        };

        NativeArray<uint4> hashes;
        NativeArray<float3x4> positions, normals;
        ComputeBuffer hashesBuffer, positionsBuffer, normalsBuffer;
        MaterialPropertyBlock propertyBlock;
        Bounds bounds;
        bool isDirty;

        public int SampleCount => resolution * resolution;
        public uint GetHash(int index) => hashes.Reinterpret<uint>(16)[index];
        public Vector3 GetPosition(int index) => positions.Reinterpret<float3>(48)[index];
        public Vector3 GetNormal(int index) => normals.Reinterpret<float3>(48)[index];

        public void Configure(Mesh mesh, Material renderMaterial, int sampleResolution, int hashSeed,
            Shape sampleShape, SpaceTRS hashDomain, float offset)
        {
            Release();
            instanceMesh = mesh;
            material = renderMaterial;
            resolution = Mathf.Clamp(sampleResolution, 1, 512);
            seed = hashSeed;
            shape = sampleShape;
            domain = hashDomain;
            displacement = offset;
            if (isActiveAndEnabled) Allocate();
        }

        void OnEnable() => Allocate();
        void OnDisable() => Release();
        void OnValidate()
        {
            resolution = Mathf.Clamp(resolution, 1, 512);
            isDirty = true;
        }

        void Allocate()
        {
            if (hashes.IsCreated) return;
            int length = SampleCount / 4 + (SampleCount & 1);
            hashes = new NativeArray<uint4>(length, Allocator.Persistent);
            positions = new NativeArray<float3x4>(length, Allocator.Persistent);
            normals = new NativeArray<float3x4>(length, Allocator.Persistent);
            hashesBuffer = new ComputeBuffer(length * 4, 4);
            positionsBuffer = new ComputeBuffer(length * 4, 12);
            normalsBuffer = new ComputeBuffer(length * 4, 12);
            propertyBlock = new MaterialPropertyBlock();
            propertyBlock.SetBuffer("_Hashes", hashesBuffer);
            propertyBlock.SetBuffer("_Positions", positionsBuffer);
            propertyBlock.SetBuffer("_Normals", normalsBuffer);
            isDirty = true;
        }

        void Release()
        {
            if (hashes.IsCreated) hashes.Dispose();
            if (positions.IsCreated) positions.Dispose();
            if (normals.IsCreated) normals.Dispose();
            hashesBuffer?.Release();
            positionsBuffer?.Release();
            normalsBuffer?.Release();
            hashesBuffer = positionsBuffer = normalsBuffer = null;
        }

        public static uint HashPosition(float3 position, int seed, SpaceTRS domain)
        {
            float3 point = mul(domain.Matrix, new float4(position, 1f));
            return SmallXXHash.Seed(seed).Eat((int)floor(point.x))
                .Eat((int)floor(point.y)).Eat((int)floor(point.z));
        }

        public void Refresh()
        {
            int length = SampleCount / 4 + (SampleCount & 1);
            if (hashes.IsCreated && hashes.Length != length) Release();
            Allocate();
            JobHandle handle = ShapeJobs[(int)shape](positions, normals, resolution,
                transform.localToWorldMatrix, default);
            new HashJob {
                positions = positions, hashes = hashes,
                hash = SmallXXHash.Seed(seed), domainTRS = domain.Matrix
            }.ScheduleParallel(hashes.Length, resolution, handle).Complete();
            hashesBuffer.SetData(hashes.Reinterpret<uint>(16));
            positionsBuffer.SetData(positions.Reinterpret<float3>(48));
            normalsBuffer.SetData(normals.Reinterpret<float3>(48));
            propertyBlock.SetVector("_Config", new Vector4(resolution, instanceScale / resolution, displacement));
            // 負の変位でも、外側に出た点が描画範囲に収まる。
            float size = 2f * cmax(abs((float3)transform.lossyScale)) + abs(displacement)
                + instanceScale / resolution;
            bounds = new Bounds(transform.position, Vector3.one * size);
            transform.hasChanged = false;
            isDirty = false;
        }

        void Update()
        {
            if (isDirty || transform.hasChanged) Refresh();
            if (instanceMesh == null || material == null) return;
            var renderParams = new RenderParams(material) { worldBounds = bounds, matProps = propertyBlock };
            Graphics.RenderMeshPrimitives(renderParams, instanceMesh, 0, SampleCount);
        }

        [BurstCompile(FloatPrecision.Standard, FloatMode.Fast, CompileSynchronously = true)]
        public struct HashJob : IJobFor
        {
            [ReadOnly] public NativeArray<float3x4> positions;
            [WriteOnly] public NativeArray<uint4> hashes;
            public SmallXXHash4 hash;
            public float3x4 domainTRS;

            public void Execute(int index)
            {
                float4x3 point = Shapes.TransformVectors(domainTRS, transpose(positions[index]));
                hashes[index] = hash.Eat((int4)floor(point.c0))
                    .Eat((int4)floor(point.c1)).Eat((int4)floor(point.c2));
            }
        }
    }
}
