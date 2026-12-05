using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public sealed class GrowingShapeBehavior : ShapeBehavior
    {
        [SerializeField] private Vector3 originalScale;
        [SerializeField] private float duration;

        public override ShapeBehaviorType BehaviorType => ShapeBehaviorType.Growing;

        public void Initialize(Shape shape, float duration)
        {
            originalScale = shape.transform.localScale;
            this.duration = duration;
            shape.transform.localScale = Vector3.zero;
        }

        public override bool GameUpdate(Shape shape, float deltaTime)
        {
            if (shape.Age < duration)
            {
                float s = shape.Age / duration;
                s = (3f - 2f * s) * s * s;
                shape.transform.localScale = s * originalScale;
                return true;
            }
            shape.transform.localScale = originalScale;
            return false;
        }

        public override void Save(GameDataWriter writer)
        {
            writer.Write(originalScale);
            writer.Write(duration);
        }

        public override void Load(GameDataReader reader)
        {
            originalScale = reader.ReadVector3();
            duration = reader.ReadFloat();
            if (duration < 0f) throw new InvalidDataException("成長時間が不正です。");
        }

        public override void Recycle() => ShapeBehaviorPool<GrowingShapeBehavior>.Reclaim(this);
    }
}
