using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson09
{
    [System.Serializable]
    public struct FloatRange
    {
        public float min;
        public float max;

        public float RandomValueInRange => Random.Range(min, max);
    }
}
