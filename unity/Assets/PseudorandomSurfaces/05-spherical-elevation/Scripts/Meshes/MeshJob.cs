using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomSurfaces.SphericalElevation.Meshes
{
    [BurstCompile(FloatPrecision.Standard, FloatMode.Fast, CompileSynchronously = true)]
    public struct MeshJob<G, S> : IJobFor
        where G : struct, IMeshGenerator
        where S : struct, IMeshStreams
    {
        G generator;
        [WriteOnly] S streams;
        public void Execute(int row) => generator.Execute(row, streams);
        public static JobHandle ScheduleParallel(
            Mesh mesh, Mesh.MeshData data, int resolution, JobHandle dependency, float displacement = 0f)
        {
            var job = new MeshJob<G, S>();
            job.generator.Resolution = resolution;
            Bounds bounds = job.generator.Bounds;
            bounds.extents += Vector3.one * Mathf.Abs(displacement);
            mesh.bounds = bounds;
            job.streams.Setup(data, mesh.bounds, job.generator.VertexCount, job.generator.IndexCount);
            return job.ScheduleParallel(job.generator.JobLength, 1, dependency);
        }
    }
    public delegate JobHandle MeshJobScheduleDelegate(
        Mesh mesh, Mesh.MeshData data, int resolution, JobHandle dependency, float displacement = 0f);
}
