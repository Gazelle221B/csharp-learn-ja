using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public enum Direction { North, East, South, West }
    public enum DirectionChange { None, TurnRight, TurnLeft, TurnAround }

    public static class DirectionExtensions
    {
        public static Direction ToDirection(this Vector3 vector)
        {
            if (vector.x > 0f) return Direction.East;
            if (vector.x < 0f) return Direction.West;
            return vector.z < 0f ? Direction.South : Direction.North;
        }

        public static float GetAngle(this Direction direction) => (float)direction * 90f;
        public static Quaternion GetRotation(this Direction direction) => Quaternion.Euler(0f, direction.GetAngle(), 0f);
        public static Vector3 GetHalfVector(this Direction direction) => direction.GetRotation() * (Vector3.forward * 0.5f);

        public static DirectionChange GetDirectionChangeTo(this Direction current, Direction next)
        {
            int difference = ((int)next - (int)current + 4) % 4;
            switch (difference)
            {
                case 0: return DirectionChange.None;
                case 1: return DirectionChange.TurnRight;
                case 3: return DirectionChange.TurnLeft;
                default: return DirectionChange.TurnAround;
            }
        }
    }
}
