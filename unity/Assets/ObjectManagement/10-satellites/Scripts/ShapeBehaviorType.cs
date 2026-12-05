using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson10
{
    public enum ShapeBehaviorType { Movement = 0, Rotation = 1, Oscillation = 2, Satellite = 3 }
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
                default: throw new System.IO.InvalidDataException("保存された振る舞いの種類が不正です。");
            }
        }
    }
}
