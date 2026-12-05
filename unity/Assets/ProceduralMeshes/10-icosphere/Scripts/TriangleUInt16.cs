using System.Runtime.InteropServices;
using Unity.Mathematics;

namespace CSharpLearn.ProceduralMeshes.Lesson10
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
}
