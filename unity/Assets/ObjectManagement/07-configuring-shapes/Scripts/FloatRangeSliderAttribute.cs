using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson07
{
    public sealed class FloatRangeSliderAttribute : PropertyAttribute
    {
        public float Min { get; }
        public float Max { get; }

        public FloatRangeSliderAttribute(float min, float max)
        {
            if (max < min) max = min;
            Min = min;
            Max = max;
        }
    }
}
