using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomNoise.NoiseVariants
{
    public abstract class Visualization : MonoBehaviour
    {
        private static readonly Shapes.ScheduleDelegate[] ShapeJobs = {
            Shapes.Job<Shapes.Plane>.ScheduleParallel,
            Shapes.Job<Shapes.Sphere>.ScheduleParallel,
            Shapes.Job<Shapes.Torus>.ScheduleParallel
        };

        [SerializeField] private Mesh instanceMesh;
        [SerializeField] private Material material;
        [SerializeField, Range(1, 512)] private int resolution = 128;
        [SerializeField] private Shape shape;
        [SerializeField, Range(0.1f, 2f)] private float instanceScale = 1f;
        [SerializeField, Range(-2f, 2f)] private float displacement = 0.2f;

        private NativeArray<float3x4> positions, normals;
        private ComputeBuffer positionsBuffer, normalsBuffer;
        private MaterialPropertyBlock propertyBlock;
        private bool dirty = true;

        public int InstanceCount => resolution * resolution;

        public void Configure(Mesh mesh, Material instanceMaterial, int pointResolution,
            Shape pointShape = Shape.Plane, float offset = 0.2f)
        {
            instanceMesh = mesh;
            material = instanceMaterial;
            resolution = Mathf.Clamp(pointResolution, 1, 512);
            shape = pointShape;
            displacement = offset;
            if (material) material.enableInstancing = true;
            Refresh();
        }

        public void Refresh()
        {
            if (positionsBuffer != null) Release();
            dirty = true;
        }

        private void OnEnable() => dirty = true;
        private void OnDisable() => Release();
        private void OnValidate() => dirty = true;

        private void Allocate()
        {
            int length = (InstanceCount + 3) / 4;
            positions = new NativeArray<float3x4>(length, Allocator.Persistent);
            normals = new NativeArray<float3x4>(length, Allocator.Persistent);
            positionsBuffer = new ComputeBuffer(length * 4, 12);
            normalsBuffer = new ComputeBuffer(length * 4, 12);
            propertyBlock = new MaterialPropertyBlock();
            propertyBlock.SetBuffer("_Positions", positionsBuffer);
            propertyBlock.SetBuffer("_Normals", normalsBuffer);
            EnableVisualization(length, propertyBlock);
        }

        private void Release()
        {
            if (positionsBuffer == null) return;
            positions.Dispose();
            normals.Dispose();
            positionsBuffer.Release();
            normalsBuffer.Release();
            positionsBuffer = normalsBuffer = null;
            DisableVisualization();
        }

        private void Update()
        {
            if (!instanceMesh || !material) return;
            if (dirty && positionsBuffer != null) Release();
            if (positionsBuffer == null) Allocate();
            if (dirty || transform.hasChanged)
            {
                UpdateVisualization(positions, resolution,
                    ShapeJobs[(int)shape](positions, normals, resolution,
                        transform.localToWorldMatrix, default));
                positionsBuffer.SetData(positions.Reinterpret<float3>(48));
                normalsBuffer.SetData(normals.Reinterpret<float3>(48));
                float scale = instanceScale / resolution;
                propertyBlock.SetVector("_Config", new Vector4(resolution, scale, displacement));
                transform.hasChanged = false;
                dirty = false;
            }
            // 変形後の各点を原点中心の半径に収め、画面外判定にも高さを含める。
            float radius = transform.lossyScale.magnitude * 0.5f + Mathf.Abs(displacement)
                + instanceScale / resolution;
            var bounds = new Bounds(transform.position, Vector3.one * (2f * radius));
            var renderParams = new RenderParams(material) { worldBounds = bounds, matProps = propertyBlock };
            Graphics.RenderMeshPrimitives(renderParams, instanceMesh, 0, InstanceCount);
        }

        protected abstract void EnableVisualization(int dataLength, MaterialPropertyBlock properties);
        protected abstract void DisableVisualization();
        protected abstract void UpdateVisualization(NativeArray<float3x4> points,
            int pointResolution, JobHandle dependency);
    }
}
