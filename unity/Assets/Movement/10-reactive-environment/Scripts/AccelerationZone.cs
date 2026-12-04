using UnityEngine;

namespace CSharpLearn.Movement
{
    public class AccelerationZone : MonoBehaviour
    {
        [SerializeField, Min(0f)] float acceleration = 10f, speed = 10f;

        void OnTriggerEnter(Collider other)
        {
            if (other.attachedRigidbody != null) Accelerate(other.attachedRigidbody);
        }

        void OnTriggerStay(Collider other)
        {
            if (other.attachedRigidbody != null) Accelerate(other.attachedRigidbody);
        }

        void Accelerate(Rigidbody body)
        {
            Vector3 velocity = transform.InverseTransformDirection(body.linearVelocity);
            if (velocity.y >= speed) return;
            if (acceleration > 0f)
            {
                velocity.y = Mathf.MoveTowards(
                    velocity.y, speed, acceleration * Time.fixedDeltaTime);
            }
            else velocity.y = speed;
            body.linearVelocity = transform.TransformDirection(velocity);
            if (body.TryGetComponent(out ReactiveSphere sphere))
            {
                sphere.PreventSnapToGround();
            }
        }
    }
}
