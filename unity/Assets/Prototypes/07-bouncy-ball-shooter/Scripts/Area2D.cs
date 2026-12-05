using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearn.Prototypes.BouncyBallShooter
{
    public struct Area2D
    {
        public float2 Extents;

        public float2 Wrap(float2 position) => position + Extents *
            math.select(math.select(0f, 2f, position < -Extents), -2f, position > Extents);

        public static Area2D FromView(Camera camera)
        {
            float height = -math.tan(math.radians(camera.fieldOfView * 0.5f)) * camera.transform.position.z;
            return new Area2D { Extents = new float2(height * camera.aspect, height) };
        }
    }

    public struct BallState
    {
        public float2 Position, Velocity;
        public float Mass, Radius, TargetRadius;
        public int Stage, Type;
        public bool Alive;

        public static float StageMass(int stage) => stage == 2 ? 1f : stage == 1 ? 0.5f : 0.25f;
        public static float StageRadius(int stage) => stage == 2 ? 1f : stage == 1 ? 0.7071067812f : 0.5f;

        public static BallState Create(float2 position, float2 velocity, int stage, int type = 0) => new BallState
        {
            Position = position, Velocity = velocity, Stage = stage, Type = type,
            Mass = StageMass(stage), Radius = StageRadius(stage), TargetRadius = StageRadius(stage), Alive = true
        };
    }

    public struct BulletState
    {
        public float2 Position, Velocity;
        public float TimeRemaining;
        public bool Exploded;
        public bool Alive => TimeRemaining > 0f;
    }
}
