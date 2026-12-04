using UnityEngine;

namespace CSharpLearn.Movement
{
    public static class CustomGravity
    {
        public static Vector3 GetGravity(Vector3 position, bool spherical = true)
        {
            return GetGravity(position, out _, spherical);
        }

        public static Vector3 GetGravity(Vector3 position, out Vector3 upAxis, bool spherical = true)
        {
            if (!spherical)
            {
                upAxis = -Physics.gravity.normalized;
                return Physics.gravity;
            }
            Vector3 up = position.normalized;
            upAxis = Physics.gravity.y < 0f ? up : -up;
            return up * Physics.gravity.y;
        }

        public static Vector3 GetUpAxis(Vector3 position, bool spherical = true)
        {
            GetGravity(position, out Vector3 upAxis, spherical);
            return upAxis;
        }
    }
}
