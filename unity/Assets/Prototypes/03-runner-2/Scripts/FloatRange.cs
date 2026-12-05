using UnityEngine;

namespace CSharpLearn.Prototypes.Runner2
{
    [System.Serializable]
    public struct FloatRange
    {
        public float min, max;
        public FloatRange(float min, float max) { this.min = min; this.max = max; }
        public float RandomValue => Random.Range(min, max);
        public FloatRange GrowExtents(float amount) => new FloatRange(min - amount, max + amount);
        public FloatRange Shift(float amount) => new FloatRange(min + amount, max + amount);
    }
}
