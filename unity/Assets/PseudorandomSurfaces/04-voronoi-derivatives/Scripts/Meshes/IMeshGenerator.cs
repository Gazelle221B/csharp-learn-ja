using UnityEngine;

namespace CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives.Meshes
{
    public interface IMeshGenerator
    {
        int Resolution { get; set; }
        int VertexCount { get; }
        int IndexCount { get; }
        int JobLength { get; }
        Bounds Bounds { get; }
        void Execute<S>(int row, S streams) where S : struct, IMeshStreams;
    }
}
