using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson09
{
    public sealed class RotationShapeBehavior : ShapeBehavior
    {
        public Vector3 AngularVelocity { get; set; }
        public override ShapeBehaviorType BehaviorType => ShapeBehaviorType.Rotation;
        public override void GameUpdate(Shape shape, float deltaTime) => shape.transform.Rotate(AngularVelocity * deltaTime);
        public override void Save(GameDataWriter writer) => writer.Write(AngularVelocity);
        public override void Load(GameDataReader reader) => AngularVelocity = reader.ReadVector3();
        public override void Recycle() => ShapeBehaviorPool<RotationShapeBehavior>.Reclaim(this);
    }
}
