using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson09
{
    public sealed class MovementShapeBehavior : ShapeBehavior
    {
        public Vector3 Velocity { get; set; }
        public override ShapeBehaviorType BehaviorType => ShapeBehaviorType.Movement;
        public override void GameUpdate(Shape shape, float deltaTime) => shape.transform.localPosition += Velocity * deltaTime;
        public override void Save(GameDataWriter writer) => writer.Write(Velocity);
        public override void Load(GameDataReader reader) => Velocity = reader.ReadVector3();
        public override void Recycle() => ShapeBehaviorPool<MovementShapeBehavior>.Reclaim(this);
    }
}
