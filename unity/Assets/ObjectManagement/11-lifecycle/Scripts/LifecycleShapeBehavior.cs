using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson11
{
    public sealed class LifecycleShapeBehavior : ShapeBehavior
    {
        [SerializeField] private float adultDuration;
        [SerializeField] private float dyingDuration;
        [SerializeField] private float dyingAge;

        public override ShapeBehaviorType BehaviorType => ShapeBehaviorType.Lifecycle;

        public void Initialize(Shape shape, float growingDuration, float adultDuration, float dyingDuration)
        {
            this.adultDuration = adultDuration;
            this.dyingDuration = dyingDuration;
            dyingAge = growingDuration + adultDuration;
            if (growingDuration > 0f)
            {
                shape.AddBehavior<GrowingShapeBehavior>().Initialize(shape, growingDuration);
            }
        }

        public override bool GameUpdate(Shape shape, float deltaTime)
        {
            if (shape.Age < dyingAge) return true;
            if (dyingDuration <= 0f)
            {
                shape.Die();
                return true;
            }
            if (!shape.IsMarkedAsDying)
            {
                shape.AddBehavior<DyingShapeBehavior>().Initialize(
                    shape, dyingDuration + dyingAge - shape.Age);
            }
            return false;
        }

        public override void Save(GameDataWriter writer)
        {
            writer.Write(adultDuration);
            writer.Write(dyingDuration);
            writer.Write(dyingAge);
        }

        public override void Load(GameDataReader reader)
        {
            adultDuration = reader.ReadFloat();
            dyingDuration = reader.ReadFloat();
            dyingAge = reader.ReadFloat();
            if (adultDuration < 0f || dyingDuration < 0f || dyingAge < 0f)
            {
                throw new InvalidDataException("寿命の時間が不正です。");
            }
        }

        public override void Recycle() => ShapeBehaviorPool<LifecycleShapeBehavior>.Reclaim(this);
    }
}
