using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

using static Unity.Mathematics.math;
using quaternion = Unity.Mathematics.quaternion;

namespace CatlikeBasics.Jobs
{
    public class Fractal : MonoBehaviour
    {
        // 1 つの部品。親からの相対的な向きと、計算済みのワールド座標・回転を持つ
        struct FractalPart
        {
            public float3 direction, worldPosition;
            public quaternion rotation, worldRotation;
            public float spinAngle;
        }

        [BurstCompile(FloatPrecision.Standard, FloatMode.Fast, CompileSynchronously = true)]
        struct UpdateFractalLevelJob : IJobFor
        {
            public float spinAngleDelta;
            public float scale;

            [ReadOnly]
            public NativeArray<FractalPart> parents;

            public NativeArray<FractalPart> parts;

            [WriteOnly]
            public NativeArray<float3x4> matrices;

            public void Execute(int i)
            {
                // 1 つの親に子が 5 つ。親の番号は i / 5
                FractalPart parent = parents[i / 5];
                FractalPart part = parts[i];
                part.spinAngle += spinAngleDelta;
                part.worldRotation = mul(
                    parent.worldRotation,
                    mul(part.rotation, quaternion.RotateY(part.spinAngle))
                );
                part.worldPosition =
                    parent.worldPosition +
                    mul(parent.worldRotation, 1.5f * scale * part.direction);
                parts[i] = part;

                // 3x3 の回転行列に一様スケールを掛け、4 列目に位置を入れる (3 行 4 列)
                float3x3 r = float3x3(part.worldRotation) * scale;
                matrices[i] = float3x4(r.c0, r.c1, r.c2, part.worldPosition);
            }
        }

        static readonly float3[] directions =
        {
            up(), right(), left(), forward(), back()
        };

        static readonly quaternion[] rotations =
        {
            quaternion.identity,
            quaternion.RotateZ(-0.5f * PI), quaternion.RotateZ(0.5f * PI),
            quaternion.RotateX(0.5f * PI), quaternion.RotateX(-0.5f * PI)
        };

        static readonly int matricesId = Shader.PropertyToID("_Matrices");

        static MaterialPropertyBlock propertyBlock;

        [SerializeField, Range(1, 8)]
        int depth = 4;

        [SerializeField]
        Mesh mesh = default;

        [SerializeField]
        Material material = default;

        NativeArray<FractalPart>[] parts;
        NativeArray<float3x4>[] matrices;
        ComputeBuffer[] matricesBuffers;

        void OnEnable()
        {
            parts = new NativeArray<FractalPart>[depth];
            matrices = new NativeArray<float3x4>[depth];
            matricesBuffers = new ComputeBuffer[depth];
            // float3x4 は float 12 個ぶん
            int stride = 12 * 4;
            for (int i = 0, length = 1; i < parts.Length; i++, length *= 5)
            {
                parts[i] = new NativeArray<FractalPart>(length, Allocator.Persistent);
                matrices[i] = new NativeArray<float3x4>(length, Allocator.Persistent);
                matricesBuffers[i] = new ComputeBuffer(length, stride);
            }

            parts[0][0] = CreatePart(0);
            for (int li = 1; li < parts.Length; li++)
            {
                NativeArray<FractalPart> levelParts = parts[li];
                for (int fpi = 0; fpi < levelParts.Length; fpi += 5)
                {
                    for (int ci = 0; ci < 5; ci++)
                    {
                        levelParts[fpi + ci] = CreatePart(ci);
                    }
                }
            }

            propertyBlock ??= new MaterialPropertyBlock();
        }

        void OnDisable()
        {
            for (int i = 0; i < matricesBuffers.Length; i++)
            {
                matricesBuffers[i].Release();
                parts[i].Dispose();
                matrices[i].Dispose();
            }

            parts = null;
            matrices = null;
            matricesBuffers = null;
        }

        void OnValidate()
        {
            // 実行中に depth などを変えたら、作り直す
            if (parts != null && enabled)
            {
                OnDisable();
                OnEnable();
            }
        }

        FractalPart CreatePart(int childIndex) => new FractalPart
        {
            direction = directions[childIndex],
            rotation = rotations[childIndex]
        };

        void Update()
        {
            float spinAngleDelta = 0.125f * PI * Time.deltaTime;

            // ルートだけはメインスレッドで更新する。ゲームオブジェクトの Transform に追従する
            FractalPart rootPart = parts[0][0];
            rootPart.spinAngle += spinAngleDelta;
            rootPart.worldRotation = mul(
                transform.rotation,
                mul(rootPart.rotation, quaternion.RotateY(rootPart.spinAngle))
            );
            rootPart.worldPosition = transform.position;
            parts[0][0] = rootPart;

            float objectScale = transform.lossyScale.x;
            float3x3 r = float3x3(rootPart.worldRotation) * objectScale;
            matrices[0][0] = float3x4(r.c0, r.c1, r.c2, rootPart.worldPosition);

            // レベルごとのジョブを、前のレベルの完了に依存させてつなぐ
            float scale = objectScale;
            JobHandle jobHandle = default;
            for (int li = 1; li < parts.Length; li++)
            {
                scale *= 0.5f;
                jobHandle = new UpdateFractalLevelJob
                {
                    spinAngleDelta = spinAngleDelta,
                    scale = scale,
                    parents = parts[li - 1],
                    parts = parts[li],
                    matrices = matrices[li]
                }.ScheduleParallel(parts[li].Length, 5, jobHandle);
            }
            jobHandle.Complete();

            var bounds = new Bounds(rootPart.worldPosition, 3f * objectScale * Vector3.one);
            for (int i = 0; i < matricesBuffers.Length; i++)
            {
                ComputeBuffer buffer = matricesBuffers[i];
                buffer.SetData(matrices[i]);
                propertyBlock.SetBuffer(matricesId, buffer);

                var renderParams = new RenderParams(material)
                {
                    worldBounds = bounds,
                    matProps = propertyBlock
                };
                Graphics.RenderMeshPrimitives(renderParams, mesh, 0, buffer.count);
            }
        }
    }
}
