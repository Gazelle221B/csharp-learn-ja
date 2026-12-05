using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson11
{
    public sealed class SatelliteShapeBehavior : ShapeBehavior
    {
        [SerializeField] private ShapeInstance focalShape;
        [SerializeField] private float frequency;
        [SerializeField] private Vector3 cosOffset, sinOffset, previousPosition;
        public ShapeInstance FocalShape => focalShape;
        public override ShapeBehaviorType BehaviorType => ShapeBehaviorType.Satellite;
        public void Initialize(Shape shape, Shape focalShape, float radius, float frequency)
        {
            this.focalShape = new ShapeInstance(focalShape);
            this.frequency = frequency;
            Vector3 orbitAxis = Random.onUnitSphere;
            do
            {
                cosOffset = Vector3.Cross(orbitAxis, Random.onUnitSphere).normalized;
            }
            while (cosOffset.sqrMagnitude < 0.1f);
            sinOffset = Vector3.Cross(cosOffset, orbitAxis);
            cosOffset *= radius;
            sinOffset *= radius;
            shape.AddBehavior<RotationShapeBehavior>().AngularVelocity =
                -360f * frequency * shape.transform.InverseTransformDirection(orbitAxis);
            GameUpdate(shape, 0f);
            previousPosition = shape.transform.localPosition;
        }
        public override bool GameUpdate(Shape shape, float deltaTime)
        {
            if (focalShape.IsValid)
            {
                float angle = 2f * Mathf.PI * frequency * shape.Age;
                previousPosition = shape.transform.localPosition;
                shape.transform.localPosition = focalShape.Shape.transform.localPosition +
                    cosOffset * Mathf.Cos(angle) + sinOffset * Mathf.Sin(angle);
                return true;
            }
            shape.AddBehavior<MovementShapeBehavior>().Velocity = deltaTime > 0f
                ? (shape.transform.localPosition - previousPosition) / deltaTime : Vector3.zero;
            return false;
        }
        public override void Save(GameDataWriter writer)
        {
            writer.Write(focalShape);
            writer.Write(frequency);
            writer.Write(cosOffset);
            writer.Write(sinOffset);
            writer.Write(previousPosition);
        }
        public override void Load(GameDataReader reader)
        {
            focalShape = reader.ReadShapeInstance();
            frequency = reader.ReadFloat();
            cosOffset = reader.ReadVector3();
            sinOffset = reader.ReadVector3();
            previousPosition = reader.ReadVector3();
        }
        public override void ResolveShapeInstances() => focalShape.Resolve();
        public override void Recycle()
        {
            focalShape = default;
            previousPosition = Vector3.zero;
            ShapeBehaviorPool<SatelliteShapeBehavior>.Reclaim(this);
        }
    }
}
