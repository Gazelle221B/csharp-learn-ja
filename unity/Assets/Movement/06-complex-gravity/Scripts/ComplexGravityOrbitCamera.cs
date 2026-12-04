using UnityEngine;

namespace CSharpLearn.Movement
{
    public class ComplexGravityOrbitCamera : GravityOrbitCamera
    {
        [SerializeField, Min(0f)] float upAlignmentSpeed = 360f;

        protected override void UpdateGravityAlignment()
        {
            Vector3 fromUp = gravityAlignment * Vector3.up;
            Vector3 toUp = ComplexGravity.GetUpAxis(focusPoint);
            float dot = Mathf.Clamp(Vector3.Dot(fromUp, toUp), -1f, 1f);
            float angle = Mathf.Acos(dot) * Mathf.Rad2Deg;
            float maxAngle = upAlignmentSpeed * Time.deltaTime;
            Quaternion newAlignment = Quaternion.FromToRotation(fromUp, toUp) * gravityAlignment;
            if (angle <= maxAngle) gravityAlignment = newAlignment;
            else gravityAlignment = Quaternion.SlerpUnclamped(gravityAlignment, newAlignment, maxAngle / angle);
        }
    }
}
