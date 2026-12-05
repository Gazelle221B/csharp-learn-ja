using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Unity.Collections;
using Unity.Collections.LowLevel.Unsafe;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives.Meshes
{
    [StructLayout(LayoutKind.Sequential)]
    public struct TriangleUInt16
    {
        public ushort a, b, c;
        public static implicit operator TriangleUInt16(int3 triangle) => new TriangleUInt16
        {
            a = (ushort)triangle.x,
            b = (ushort)triangle.y,
            c = (ushort)triangle.z
        };
    }
    public struct SingleStream : IMeshStreams
    {
        // 頂点と索引は同じ MeshData の別区画。各ジョブは担当行だけへ書く。
        [NativeDisableContainerSafetyRestriction] NativeArray<Vertex> vertices;
        [NativeDisableContainerSafetyRestriction] NativeArray<TriangleUInt16> triangles;
        public void Setup(Mesh.MeshData data, Bounds bounds, int vertexCount, int indexCount)
        {
            data.SetVertexBufferParams(vertexCount,
                new VertexAttributeDescriptor(VertexAttribute.Position, dimension: 3),
                new VertexAttributeDescriptor(VertexAttribute.Normal, dimension: 3),
                new VertexAttributeDescriptor(VertexAttribute.Tangent, dimension: 4),
                new VertexAttributeDescriptor(VertexAttribute.TexCoord0, dimension: 2));
            data.SetIndexBufferParams(indexCount, IndexFormat.UInt16);
            data.subMeshCount = 1;
            data.SetSubMesh(0, new SubMeshDescriptor(0, indexCount)
            {
                bounds = bounds,
                vertexCount = vertexCount
            }, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices);
            vertices = data.GetVertexData<Vertex>();
            triangles = data.GetIndexData<ushort>().Reinterpret<TriangleUInt16>(2);
        }
        [MethodImpl(MethodImplOptions.AggressiveInlining)]
        public void SetVertex(int index, Vertex vertex) => vertices[index] = vertex;
        [MethodImpl(MethodImplOptions.AggressiveInlining)]
        public void SetTriangle(int index, int3 triangle) => triangles[index] = triangle;
    }
}
