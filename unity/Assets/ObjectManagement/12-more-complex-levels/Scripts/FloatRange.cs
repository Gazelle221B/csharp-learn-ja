using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    [System.Serializable]
    public struct FloatRange
    {
        public float min;
        public float max;

        public float RandomValueInRange => Random.Range(min, max);
    }
}
