using System.Runtime.InteropServices;
using Unity.Mathematics;

namespace CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives.Meshes
{
    [StructLayout(LayoutKind.Sequential)]
    public struct Vertex
    {
        public float3 position, normal;
        public float4 tangent;
        public float2 texCoord0;
    }
}
