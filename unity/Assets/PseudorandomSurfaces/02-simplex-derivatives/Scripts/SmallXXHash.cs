using Unity.Mathematics;

namespace CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives
{
    public readonly struct SmallXXHash
    {
        const uint PrimeA = 0x9E3779B1u, PrimeB = 0x85EBCA77u;
        const uint PrimeC = 0xC2B2AE3Du, PrimeD = 0x27D4EB2Fu, PrimeE = 0x165667B1u;
        readonly uint accumulator;

        public SmallXXHash(uint accumulator) => this.accumulator = accumulator;
        public static SmallXXHash Seed(int seed) => new SmallXXHash(unchecked((uint)seed + PrimeE));
        static uint RotateLeft(uint data, int steps) => (data << steps) | (data >> (32 - steps));
        public SmallXXHash Eat(int data) => new SmallXXHash(
            unchecked(RotateLeft(accumulator + (uint)data * PrimeC, 17) * PrimeD));
        public SmallXXHash Eat(byte data) => new SmallXXHash(
            unchecked(RotateLeft(accumulator + data * PrimeE, 11) * PrimeA));
        public static implicit operator uint(SmallXXHash hash)
        {
            uint value = hash.accumulator;
            unchecked
            {
                value ^= value >> 15;
                value *= PrimeB;
                value ^= value >> 13;
                value *= PrimeC;
                value ^= value >> 16;
            }
            return value;
        }
        public static implicit operator SmallXXHash4(SmallXXHash hash) => new SmallXXHash4(hash.accumulator);
    }

    public readonly struct SmallXXHash4
    {
        const uint PrimeB = 0x85EBCA77u, PrimeC = 0xC2B2AE3Du;
        const uint PrimeD = 0x27D4EB2Fu, PrimeE = 0x165667B1u;
        readonly uint4 accumulator;

        public SmallXXHash4(uint4 accumulator) => this.accumulator = accumulator;
        public static SmallXXHash4 Seed(int4 seed) => new SmallXXHash4((uint4)seed + PrimeE);
        public static implicit operator SmallXXHash4(uint4 accumulator) => new SmallXXHash4(accumulator);
        static uint4 RotateLeft(uint4 data, int steps) => (data << steps) | (data >> (32 - steps));
        public SmallXXHash4 Eat(int4 data) => new SmallXXHash4(
            RotateLeft(accumulator + (uint4)data * PrimeC, 17) * PrimeD);
        public static SmallXXHash4 operator +(SmallXXHash4 hash, int offset) =>
            new SmallXXHash4(hash.accumulator + (uint)offset);

        public static SmallXXHash4 Select(SmallXXHash4 a, SmallXXHash4 b, bool4 condition) => new SmallXXHash4(Unity.Mathematics.math.select(a.accumulator, b.accumulator, condition));
        public uint4 BytesA => (uint4)this & 255u;
        public uint4 GetBits(int count, int shift) =>
            ((uint4)this >> shift) & (uint)((1 << count) - 1);
        public float4 GetBitsAsFloats01(int count, int shift) =>
            (float4)GetBits(count, shift) * (1f / ((1 << count) - 1));
        public uint4 BytesB => ((uint4)this >> 8) & 255u;
        public uint4 BytesC => ((uint4)this >> 16) & 255u;
        public uint4 BytesD => (uint4)this >> 24;
        public float4 Floats01A => (float4)BytesA * (1f / 255f);
        public float4 Floats01B => (float4)BytesB * (1f / 255f);
        public float4 Floats01C => (float4)BytesC * (1f / 255f);
        public float4 Floats01D => (float4)BytesD * (1f / 255f);
        public static implicit operator uint4(SmallXXHash4 hash)
        {
            uint4 value = hash.accumulator;
            value ^= value >> 15;
            value *= PrimeB;
            value ^= value >> 13;
            value *= PrimeC;
            value ^= value >> 16;
            return value;
        }
    }
}
