using System.Runtime.InteropServices;
using Unity.Collections;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.ProceduralMeshes.Lesson01
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public class AdvancedSingleStreamProceduralMesh : MonoBehaviour
    {
        [StructLayout(LayoutKind.Sequential)]
        struct Vertex
        {
            public float3 position;
            public float3 normal;
            public half4 tangent;
            public half2 texCoord0;
        }

        Mesh mesh;

        void OnEnable()
        {
            mesh = CreateMesh();
            GetComponent<MeshFilter>().sharedMesh = mesh;
        }

        void OnDisable()
        {
            GetComponent<MeshFilter>().sharedMesh = null;
            if (Application.isPlaying) Destroy(mesh);
            else DestroyImmediate(mesh);
            mesh = null;
        }

        public static Mesh CreateMesh()
        {
            Mesh.MeshDataArray meshDataArray = Mesh.AllocateWritableMeshData(1);
            Mesh.MeshData meshData = meshDataArray[0];
            var attributes = new NativeArray<VertexAttributeDescriptor>(
                4, Allocator.Temp, NativeArrayOptions.UninitializedMemory
            );
            attributes[0] = new VertexAttributeDescriptor(dimension: 3);
            attributes[1] = new VertexAttributeDescriptor(
                VertexAttribute.Normal, dimension: 3
            );
            attributes[2] = new VertexAttributeDescriptor(
                VertexAttribute.Tangent, VertexAttributeFormat.Float16, 4
            );
            attributes[3] = new VertexAttributeDescriptor(
                VertexAttribute.TexCoord0, VertexAttributeFormat.Float16, 2
            );
            meshData.SetVertexBufferParams(4, attributes);
            attributes.Dispose();

            half zero = new half(0f);
            half one = new half(1f);
            NativeArray<Vertex> vertices = meshData.GetVertexData<Vertex>();
            var vertex = new Vertex {
                normal = new float3(0f, 0f, -1f),
                tangent = new half4(one, zero, zero, new half(-1f))
            };
            vertex.position = new float3(0f, 0f, 0f);
            vertex.texCoord0 = new half2(zero, zero);
            vertices[0] = vertex;
            vertex.position = new float3(1f, 0f, 0f);
            vertex.texCoord0 = new half2(one, zero);
            vertices[1] = vertex;
            vertex.position = new float3(0f, 1f, 0f);
            vertex.texCoord0 = new half2(zero, one);
            vertices[2] = vertex;
            vertex.position = new float3(1f, 1f, 0f);
            vertex.texCoord0 = new half2(one, one);
            vertices[3] = vertex;

            meshData.SetIndexBufferParams(6, IndexFormat.UInt16);
            NativeArray<ushort> indices = meshData.GetIndexData<ushort>();
            indices[0] = 0;
            indices[1] = 2;
            indices[2] = 1;
            indices[3] = 1;
            indices[4] = 2;
            indices[5] = 3;

            var bounds = new Bounds(
                new Vector3(0.5f, 0.5f, 0f), new Vector3(1f, 1f, 0f)
            );
            meshData.subMeshCount = 1;
            meshData.SetSubMesh(0, new SubMeshDescriptor(0, 6) {
                bounds = bounds,
                vertexCount = 4
            }, MeshUpdateFlags.DontRecalculateBounds);
            var result = new Mesh { name = "Single-Stream Procedural Mesh" };
            Mesh.ApplyAndDisposeWritableMeshData(meshDataArray, result);
            result.bounds = bounds;
            return result;
        }
    }
}
