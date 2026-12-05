using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.ProceduralMeshes.Lesson07
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public class ProceduralMesh : MonoBehaviour
    {
        [Flags]
        public enum MeshOptimizationMode { Nothing = 0, ReorderIndices = 1, ReorderVertices = 2 }
        [Flags]
        public enum GizmoMode { None = 0, Vertices = 1, Triangles = 2 }

        public MeshOptimizationMode Optimization;
        public GizmoMode GizmosToDraw;
        [Range(1, 50)] public int Resolution = 1;

        Mesh mesh;
        Vector3[] vertices;
        int[] triangles;
        public Mesh Mesh => mesh;

        public static Mesh Build(
            int resolution = 1, MeshOptimizationMode optimization = MeshOptimizationMode.Nothing)
        {
            if (resolution < 1 || resolution > 50)
                throw new ArgumentOutOfRangeException("resolution", "解像度は 1〜50 です。");
            if ((optimization & ~(MeshOptimizationMode.ReorderIndices | MeshOptimizationMode.ReorderVertices)) != 0)
                throw new ArgumentOutOfRangeException("optimization");
            var result = new Mesh { name = "SharedCubeSphere" };
            Mesh.MeshDataArray data = Mesh.AllocateWritableMeshData(1);
            try
            {
                MeshJob<SharedCubeSphere, PositionStream>.ScheduleParallel(result, data[0], resolution, default).Complete();
            }
            catch
            {
                data.Dispose();
                if (Application.isPlaying) Destroy(result);
                else DestroyImmediate(result);
                throw;
            }
            Mesh.ApplyAndDisposeWritableMeshData(data, result, MeshUpdateFlags.DontRecalculateBounds);
            if (optimization == MeshOptimizationMode.ReorderIndices) result.OptimizeIndexBuffers();
            else if (optimization == MeshOptimizationMode.ReorderVertices) result.OptimizeReorderVertexBuffer();
            else if (optimization != MeshOptimizationMode.Nothing) result.Optimize();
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
            Mesh replacement = Build(Resolution, Optimization);
            ReleaseMesh();
            mesh = replacement;
            GetComponent<MeshFilter>().sharedMesh = mesh;
        }

        void OnDestroy() => ReleaseMesh();

        void OnDrawGizmosSelected()
        {
            if (!mesh || GizmosToDraw == GizmoMode.None) return;

            vertices ??= mesh.vertices;
            if ((GizmosToDraw & GizmoMode.Vertices) != 0)
            {
                Gizmos.color = Color.cyan;
                foreach (Vector3 vertex in vertices)
                    Gizmos.DrawSphere(transform.TransformPoint(vertex), 0.02f);
            }

            if ((GizmosToDraw & GizmoMode.Triangles) == 0) return;

            triangles ??= mesh.triangles;
            for (int i = 0; i < triangles.Length; i += 3)
            {
                // 色は三角形の一覧の先頭から末尾へ徐々に明るくなる。
                float brightness = (float)i / (triangles.Length - 3);
                Gizmos.color = new Color(brightness, 0f, brightness);
                Vector3 center = (vertices[triangles[i]] + vertices[triangles[i + 1]]
                    + vertices[triangles[i + 2]]) / 3f;
                Gizmos.DrawSphere(transform.TransformPoint(center), 0.02f);
            }
        }

        void ReleaseMesh()
        {
            if (!mesh) return;
            if (Application.isPlaying) Destroy(mesh);
            else DestroyImmediate(mesh);
            mesh = null;
            vertices = null;
            triangles = null;
        }
    }
}

