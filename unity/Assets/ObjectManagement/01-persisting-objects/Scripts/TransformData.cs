using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson01
{
    public readonly struct TransformData
    {
        public const int ByteSize = 10 * sizeof(float);

        private readonly Vector3 position;
        private readonly Quaternion rotation;
        private readonly Vector3 scale;

        private TransformData(Vector3 position, Quaternion rotation, Vector3 scale)
        {
            this.position = position;
            this.rotation = rotation;
            this.scale = scale;
        }

        public static TransformData Read(GameDataReader reader) =>
            new TransformData(reader.ReadVector3(), reader.ReadQuaternion(), reader.ReadVector3());

        public void ApplyTo(Transform target)
        {
            target.localPosition = position;
            target.localRotation = rotation;
            target.localScale = scale;
        }
    }
}
