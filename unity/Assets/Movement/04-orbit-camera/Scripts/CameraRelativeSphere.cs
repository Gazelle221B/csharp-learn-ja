using UnityEngine;

namespace CSharpLearn.Movement
{
    public class CameraRelativeSphere : SurfaceSphere
    {
        [SerializeField] Transform inputSpace;

        protected override Vector3 GetDesiredVelocity(Vector2 input)
        {
            if (inputSpace == null) return base.GetDesiredVelocity(input);
            Vector3 right = inputSpace.right;
            Vector3 forward = inputSpace.forward;
            right.y = forward.y = 0f;
            return (right.normalized * input.x + forward.normalized * input.y) * maxSpeed;
        }
    }
}
