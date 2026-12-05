using Unity.Collections;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.ProceduralMeshes.Lesson01
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public class AdvancedMultiStreamProceduralMesh : MonoBehaviour
    {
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
                VertexAttribute.Normal, dimension: 3, stream: 1
            );
            attributes[2] = new VertexAttributeDescriptor(
                VertexAttribute.Tangent, VertexAttributeFormat.Float16, 4, 2
            );
            attributes[3] = new VertexAttributeDescriptor(
                VertexAttribute.TexCoord0, VertexAttributeFormat.Float16, 2, 3
            );
            meshData.SetVertexBufferParams(4, attributes);
            attributes.Dispose();

            NativeArray<float3> positions = meshData.GetVertexData<float3>();
            positions[0] = new float3(0f, 0f, 0f);
            positions[1] = new float3(1f, 0f, 0f);
            positions[2] = new float3(0f, 1f, 0f);
            positions[3] = new float3(1f, 1f, 0f);
            NativeArray<float3> normals = meshData.GetVertexData<float3>(1);
            normals[0] = normals[1] = normals[2] = normals[3] =
                new float3(0f, 0f, -1f);

            half zero = new half(0f);
            half one = new half(1f);
            NativeArray<half4> tangents = meshData.GetVertexData<half4>(2);
            tangents[0] = tangents[1] = tangents[2] = tangents[3] =
                new half4(one, zero, zero, new half(-1f));
            NativeArray<half2> texCoords = meshData.GetVertexData<half2>(3);
            texCoords[0] = new half2(zero, zero);
            texCoords[1] = new half2(one, zero);
            texCoords[2] = new half2(zero, one);
            texCoords[3] = new half2(one, one);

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
            var result = new Mesh { name = "Multi-Stream Procedural Mesh" };
            Mesh.ApplyAndDisposeWritableMeshData(meshDataArray, result);
            result.bounds = bounds;
            return result;
        }
    }
}
