using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson12
{
    public enum ShapeBehaviorType
    {
        Movement = 0, Rotation = 1, Oscillation = 2, Satellite = 3,
        Growing = 4, Dying = 5, Lifecycle = 6
    }
    public static class ShapeBehaviorTypeMethods
    {
        public static ShapeBehavior GetInstance(this ShapeBehaviorType type)
        {
            switch (type)
            {
                case ShapeBehaviorType.Movement: return ShapeBehaviorPool<MovementShapeBehavior>.Get();
                case ShapeBehaviorType.Rotation: return ShapeBehaviorPool<RotationShapeBehavior>.Get();
                case ShapeBehaviorType.Oscillation: return ShapeBehaviorPool<OscillationShapeBehavior>.Get();
                case ShapeBehaviorType.Satellite: return ShapeBehaviorPool<SatelliteShapeBehavior>.Get();
                case ShapeBehaviorType.Growing: return ShapeBehaviorPool<GrowingShapeBehavior>.Get();
                case ShapeBehaviorType.Dying: return ShapeBehaviorPool<DyingShapeBehavior>.Get();
                case ShapeBehaviorType.Lifecycle: return ShapeBehaviorPool<LifecycleShapeBehavior>.Get();
                default: throw new System.IO.InvalidDataException("保存された振る舞いの種類が不正です。");
            }
        }
    }
}
