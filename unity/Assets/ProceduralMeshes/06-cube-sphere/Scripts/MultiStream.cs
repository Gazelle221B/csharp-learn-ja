using System.Runtime.CompilerServices;
using Unity.Collections;
using Unity.Collections.LowLevel.Unsafe;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.ProceduralMeshes.Lesson06
{
    public struct MultiStream : IMeshStreams
    {
        [NativeDisableContainerSafetyRestriction] NativeArray<float3> positions, normals;
        [NativeDisableContainerSafetyRestriction] NativeArray<float4> tangents;
        [NativeDisableContainerSafetyRestriction] NativeArray<float2> texCoords;
        [NativeDisableContainerSafetyRestriction] NativeArray<TriangleUInt16> triangles;
        public void Setup(Mesh.MeshData data, Bounds bounds, int vertexCount, int indexCount)
        {
            data.SetVertexBufferParams(vertexCount,
                new VertexAttributeDescriptor(VertexAttribute.Position, dimension: 3),
                new VertexAttributeDescriptor(VertexAttribute.Normal, dimension: 3, stream: 1),
                new VertexAttributeDescriptor(VertexAttribute.Tangent, dimension: 4, stream: 2),
                new VertexAttributeDescriptor(VertexAttribute.TexCoord0, dimension: 2, stream: 3));
            data.SetIndexBufferParams(indexCount, IndexFormat.UInt16);
            data.subMeshCount = 1;
            data.SetSubMesh(0, new SubMeshDescriptor(0, indexCount)
            {
                bounds = bounds,
                vertexCount = vertexCount
            }, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices);
            positions = data.GetVertexData<float3>();
            normals = data.GetVertexData<float3>(1);
            tangents = data.GetVertexData<float4>(2);
            texCoords = data.GetVertexData<float2>(3);
            triangles = data.GetIndexData<ushort>().Reinterpret<TriangleUInt16>(2);
        }
        [MethodImpl(MethodImplOptions.AggressiveInlining)]
        public void SetVertex(int index, Vertex vertex)
        {
            positions[index] = vertex.position;
            normals[index] = vertex.normal;
            tangents[index] = vertex.tangent;
            texCoords[index] = vertex.texCoord0;
        }
        [MethodImpl(MethodImplOptions.AggressiveInlining)]
        public void SetTriangle(int index, int3 triangle) => triangles[index] = triangle;
    }
}

