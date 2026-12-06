using UnityEngine;

namespace CSharpLearn.HexMap.RegionsAndErosion
{
    public struct HexHash
    {
        public float A, B, C, D, E;

        public static HexHash Create() => new HexHash
        {
            A = Random.value * 0.999f,
            B = Random.value * 0.999f,
            C = Random.value * 0.999f,
            D = Random.value * 0.999f,
            E = Random.value * 0.999f
        };
    }
}
