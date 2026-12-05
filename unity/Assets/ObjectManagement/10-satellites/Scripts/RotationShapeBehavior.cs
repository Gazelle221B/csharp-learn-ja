using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson10
{
    public sealed class RotationShapeBehavior : ShapeBehavior
    {
        public Vector3 AngularVelocity { get; set; }
        public override ShapeBehaviorType BehaviorType => ShapeBehaviorType.Rotation;
        public override bool GameUpdate(Shape shape, float deltaTime)
        {
            shape.transform.Rotate(AngularVelocity * deltaTime);
            return true;
        }
        public override void Save(GameDataWriter writer) => writer.Write(AngularVelocity);
        public override void Load(GameDataReader reader) => AngularVelocity = reader.ReadVector3();
        public override void Recycle() => ShapeBehaviorPool<RotationShapeBehavior>.Reclaim(this);
    }
}
