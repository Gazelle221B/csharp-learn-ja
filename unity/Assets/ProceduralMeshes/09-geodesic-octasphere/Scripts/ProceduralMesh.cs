using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.ProceduralMeshes.Lesson09
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public class ProceduralMesh : MonoBehaviour
    {
        [Range(1, 50)] public int Resolution = 1;
        Mesh mesh;
        public Mesh Mesh => mesh;
        public static Mesh Build(
            int resolution = 1)
        {
            if (resolution < 1 || resolution > 50)
                throw new ArgumentOutOfRangeException("resolution", "解像度は 1〜50 です。");
            var result = new Mesh { name = "GeoOctasphere" };
            Mesh.MeshDataArray data = Mesh.AllocateWritableMeshData(1);
            try
            {
                MeshJob<GeoOctasphere, SingleStream>.ScheduleParallel(result, data[0], resolution, default).Complete();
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
            Mesh replacement = Build(Resolution);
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

