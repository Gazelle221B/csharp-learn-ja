using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson11
{
    public sealed class DyingShapeBehavior : ShapeBehavior
    {
        [SerializeField] private Vector3 originalScale;
        [SerializeField] private float duration;
        [SerializeField] private float dyingAge;

        public override ShapeBehaviorType BehaviorType => ShapeBehaviorType.Dying;

        public void Initialize(Shape shape, float duration)
        {
            originalScale = shape.transform.localScale;
            this.duration = duration;
            dyingAge = shape.Age;
            shape.MarkAsDying();
        }

        public override bool GameUpdate(Shape shape, float deltaTime)
        {
            float elapsed = shape.Age - dyingAge;
            if (elapsed < duration)
            {
                float s = 1f - elapsed / duration;
                s = (3f - 2f * s) * s * s;
                shape.transform.localScale = s * originalScale;
                return true;
            }
            shape.Die();
            return true;
        }

        public override void Save(GameDataWriter writer)
        {
            writer.Write(originalScale);
            writer.Write(duration);
            writer.Write(dyingAge);
        }

        public override void Load(GameDataReader reader)
        {
            originalScale = reader.ReadVector3();
            duration = reader.ReadFloat();
            dyingAge = reader.ReadFloat();
            if (dyingAge < 0f) throw new InvalidDataException("縮み始めた年齢が不正です。");
        }

        public override void Recycle() => ShapeBehaviorPool<DyingShapeBehavior>.Reclaim(this);
    }
}
