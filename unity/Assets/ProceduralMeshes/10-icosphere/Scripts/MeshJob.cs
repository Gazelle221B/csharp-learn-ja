using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using UnityEngine;

namespace CSharpLearn.ProceduralMeshes.Lesson10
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
            Mesh mesh, Mesh.MeshData data, int resolution, JobHandle dependency)
        {
            var job = new MeshJob<G, S>();
            job.generator.Resolution = resolution;
            mesh.bounds = job.generator.Bounds;
            job.streams.Setup(data, mesh.bounds, job.generator.VertexCount, job.generator.IndexCount);
            return job.ScheduleParallel(job.generator.JobLength, 1, dependency);
        }
    }
    public delegate JobHandle MeshJobScheduleDelegate(
        Mesh mesh, Mesh.MeshData data, int resolution, JobHandle dependency);
}

