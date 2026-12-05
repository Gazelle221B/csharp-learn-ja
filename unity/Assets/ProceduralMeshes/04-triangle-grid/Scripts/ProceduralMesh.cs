using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.ProceduralMeshes.Lesson04
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public class ProceduralMesh : MonoBehaviour
    {
        public enum MeshType { SquareGrid, SharedSquareGrid, SharedTriangleGrid, PointyHexagonGrid, FlatHexagonGrid }
        public enum StreamMode { Single, Multi }
        [Range(1, 50)] public int Resolution = 1;
        public MeshType Type;
        public StreamMode Streams;
        Mesh mesh;
        public Mesh Mesh => mesh;
        static readonly MeshJobScheduleDelegate[] singleJobs = 
        {
            MeshJob<SquareGrid, SingleStream>.ScheduleParallel,
            MeshJob<SharedSquareGrid, SingleStream>.ScheduleParallel,
            MeshJob<SharedTriangleGrid, SingleStream>.ScheduleParallel,
            MeshJob<PointyHexagonGrid, SingleStream>.ScheduleParallel,
            MeshJob<FlatHexagonGrid, SingleStream>.ScheduleParallel
        };
        static readonly MeshJobScheduleDelegate[] multiJobs = 
        {
            MeshJob<SquareGrid, MultiStream>.ScheduleParallel,
            MeshJob<SharedSquareGrid, MultiStream>.ScheduleParallel,
            MeshJob<SharedTriangleGrid, MultiStream>.ScheduleParallel,
            MeshJob<PointyHexagonGrid, MultiStream>.ScheduleParallel,
            MeshJob<FlatHexagonGrid, MultiStream>.ScheduleParallel
        };

        public static Mesh Build(
            int resolution = 1, MeshType type = MeshType.SquareGrid, bool multiStream = false)
        {
            if (resolution < 1 || resolution > 50)
                throw new ArgumentOutOfRangeException("resolution", "解像度は 1〜50 です。");
            var jobs = multiStream ? multiJobs : singleJobs;
            if ((int)type < 0 || (int)type >= jobs.Length)
                throw new ArgumentOutOfRangeException("type");
            var result = new Mesh { name = "Procedural Mesh " + type };
            Mesh.MeshDataArray data = Mesh.AllocateWritableMeshData(1);
            try
            {
                jobs[(int)type](result, data[0], resolution, default).Complete();
            }
            catch
            {
                data.Dispose();
                if (Application.isPlaying) Destroy(result);
                else DestroyImmediate(result);
                throw;
            }
            Mesh.ApplyAndDisposeWritableMeshData(data, result, MeshUpdateFlags.DontRecalculateBounds);
            return result;
        }

        void OnValidate() => enabled = true;

        void Update()
        {
            GenerateMesh();
            enabled = false;
        }

        public void GenerateMesh()
        {
            Mesh replacement = Build(Resolution, Type, Streams == StreamMode.Multi);
            ReleaseMesh();
            mesh = replacement;
            GetComponent<MeshFilter>().sharedMesh = mesh;
        }

        void OnDestroy() => ReleaseMesh();

        void ReleaseMesh()
        {
            if (!mesh) return;
            if (Application.isPlaying) Destroy(mesh);
            else DestroyImmediate(mesh);
            mesh = null;
        }
    }
}
