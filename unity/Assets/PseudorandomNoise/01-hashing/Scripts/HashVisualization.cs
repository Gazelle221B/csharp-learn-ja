using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomNoise.Hashing
{
    public class HashVisualization : MonoBehaviour
    {
        [BurstCompile(FloatPrecision.Standard, FloatMode.Fast)]
        public struct HashJob : IJobFor
        {
            [WriteOnly] public NativeArray<uint> hashes;
            public int resolution;
            public float invResolution;
            public SmallXXHash hash;

            public void Execute(int i)
            {
                // 512 行まで、丸め誤差で行の先頭が前の行へ戻らないようにする。
                int v = (int)math.floor(invResolution * i + 0.0001f);
                int u = i - resolution * v - resolution / 2;
                v -= resolution / 2;
                hashes[i] = hash.Eat(u).Eat(v);
            }
        }

        [SerializeField] Mesh instanceMesh;
        [SerializeField] Material material;
        [SerializeField, Range(1, 512)] int resolution = 32;
        [SerializeField] int seed;
        [SerializeField, Range(-2f, 2f)] float verticalOffset = 1f;

        NativeArray<uint> hashes;
        ComputeBuffer hashesBuffer;
        MaterialPropertyBlock propertyBlock;
        bool dirty;

        public int Resolution => resolution;
        public int Seed => seed;
        public float VerticalOffset => verticalOffset;
        public NativeArray<uint>.ReadOnly Hashes => hashes.AsReadOnly();

        public void Configure(Mesh mesh, Material instanceMaterial, int resolution = 32,
            int seed = 0, float verticalOffset = 1f)
        {
            instanceMesh = mesh;
            material = instanceMaterial;
            this.resolution = Mathf.Clamp(resolution, 1, 512);
            this.seed = seed;
            this.verticalOffset = Mathf.Clamp(verticalOffset, -2f, 2f);
            if (isActiveAndEnabled) Refresh();
        }

        void OnEnable() => Refresh();

        public void Refresh()
        {
            Release();
            resolution = Mathf.Clamp(resolution, 1, 512);
            int length = resolution * resolution;
            hashes = new NativeArray<uint>(length, Allocator.Persistent);
            new HashJob
            {
                hashes = hashes,
                resolution = resolution,
                invResolution = 1f / resolution,
                hash = SmallXXHash.Seed(seed)
            }.ScheduleParallel(length, resolution, default).Complete();

            hashesBuffer = new ComputeBuffer(length, sizeof(uint));
            hashesBuffer.SetData(hashes);
            propertyBlock ??= new MaterialPropertyBlock();
            propertyBlock.SetBuffer("_Hashes", hashesBuffer);
            propertyBlock.SetVector("_Config", new Vector4(
                resolution, 1f / resolution, verticalOffset / resolution));
            dirty = false;
        }

        void OnValidate()
        {
            // Inspector の通知中は GPU の確保をせず、次の Update で作り直す。
            dirty = true;
        }

        void Update()
        {
            if (dirty) Refresh();
            if (instanceMesh == null || material == null || hashesBuffer == null) return;
            var renderParams = new RenderParams(material)
            {
                worldBounds = new Bounds(Vector3.zero,
                    Vector3.one * (1f + (1f + Mathf.Abs(verticalOffset)) / resolution)),
                matProps = propertyBlock
            };
            Graphics.RenderMeshPrimitives(renderParams, instanceMesh, 0, hashes.Length);
        }

        void OnDisable() => Release();

        void Release()
        {
            if (hashes.IsCreated) hashes.Dispose();
            hashesBuffer?.Release();
            hashesBuffer = null;
        }
    }
}
