using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives.Meshes
{
    public interface IMeshStreams
    {
        void Setup(Mesh.MeshData data, Bounds bounds, int vertexCount, int indexCount);
        void SetVertex(int index, Vertex vertex);
        void SetTriangle(int index, int3 triangle);
    }
}
