using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.ProceduralMeshes.Lesson06
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public class ProceduralMesh : MonoBehaviour
    {
        public enum MeshType { CubeSphere, NormalizedCubeSphere, Cube }
        public enum StreamMode { Single, Multi }
        [Range(1, 50)] public int Resolution = 1;
        public MeshType Type;
        public StreamMode Streams;
        [Flags]
        public enum GizmoMode { Nothing = 0, Vertices = 1, Normals = 2, Tangents = 4 }
        public GizmoMode GizmosToDraw;
        public enum MaterialMode { Flat, Ripple, LatLonMap, CubeMap }
        public MaterialMode Material;
        public Material[] Materials = Array.Empty<Material>();
        Mesh mesh;
        Vector3[] positions;
        Vector3[] normals;
        Vector4[] tangents;
        public Mesh Mesh => mesh;
        static readonly MeshJobScheduleDelegate[] singleJobs =
        {
            MeshJob<CubeSphere, SingleStream>.ScheduleParallel,
            MeshJob<NormalizedCubeSphere, SingleStream>.ScheduleParallel,
            MeshJob<Cube, SingleStream>.ScheduleParallel
        };
        static readonly MeshJobScheduleDelegate[] multiJobs =
        {
            MeshJob<CubeSphere, MultiStream>.ScheduleParallel,
            MeshJob<NormalizedCubeSphere, MultiStream>.ScheduleParallel,
            MeshJob<Cube, MultiStream>.ScheduleParallel
        };

        public static Mesh Build(
            int resolution = 1, MeshType type = MeshType.CubeSphere, bool multiStream = false)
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
            int materialIndex = (int)Material;
            if (Materials != null && materialIndex >= 0 && materialIndex < Materials.Length && Materials[materialIndex])
                GetComponent<MeshRenderer>().sharedMaterial = Materials[materialIndex];
        }

        void OnDrawGizmos()
        {
            if (!mesh || GizmosToDraw == GizmoMode.Nothing) return;
            bool drawVertices = (GizmosToDraw & GizmoMode.Vertices) != 0;
            bool drawNormals = (GizmosToDraw & GizmoMode.Normals) != 0;
            bool drawTangents = (GizmosToDraw & GizmoMode.Tangents) != 0;
            positions ??= mesh.vertices;
            if (drawNormals) normals ??= mesh.normals;
            if (drawTangents) tangents ??= mesh.tangents;
            for (int i = 0; i < positions.Length; i++)
            {
                Vector3 position = transform.TransformPoint(positions[i]);
                if (drawVertices)
                {
                    Gizmos.color = Color.cyan;
                    Gizmos.DrawSphere(position, 0.015f);
                }
                if (drawNormals)
                {
                    Gizmos.color = Color.green;
                    Gizmos.DrawRay(position, transform.TransformDirection(normals[i]) * 0.15f);
                }
                if (drawTangents)
                {
                    Gizmos.color = Color.red;
                    Gizmos.DrawRay(position, transform.TransformDirection((Vector3)tangents[i]) * 0.15f);
                }
            }
        }

        void OnDestroy() => ReleaseMesh();

        void ReleaseMesh()
        {
            if (!mesh) return;
            if (Application.isPlaying) Destroy(mesh);
            else DestroyImmediate(mesh);
            mesh = null;
            positions = null;
            normals = null;
            tangents = null;
        }
    }
}

