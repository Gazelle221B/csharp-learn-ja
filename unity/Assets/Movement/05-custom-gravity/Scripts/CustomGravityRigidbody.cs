using UnityEngine;

namespace CSharpLearn.Movement
{
    [RequireComponent(typeof(Rigidbody))]
    public class CustomGravityRigidbody : MonoBehaviour
    {
        [SerializeField] bool sphericalGravity = true;
        [SerializeField] bool floatToSleep;
        protected Rigidbody body;
        float floatDelay;

        protected virtual void Awake()
        {
            body = GetComponent<Rigidbody>();
            body.useGravity = false;
        }

        protected virtual Vector3 GetGravity(Vector3 position)
        {
            return CustomGravity.GetGravity(position, sphericalGravity);
        }

        void FixedUpdate()
        {
            if (body.isKinematic) return;
            if (floatToSleep)
            {
                if (body.IsSleeping())
                {
                    floatDelay = 0f;
                    return;
                }
                if (body.linearVelocity.sqrMagnitude < 0.0001f)
                {
                    floatDelay += Time.fixedDeltaTime;
                    if (floatDelay >= 1f) return;
                }
                else floatDelay = 0f;
            }
            body.AddForce(GetGravity(body.position), ForceMode.Acceleration);
        }
    }
}
