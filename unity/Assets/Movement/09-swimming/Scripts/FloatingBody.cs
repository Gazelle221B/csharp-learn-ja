using UnityEngine;

namespace CSharpLearn.Movement
{
    [RequireComponent(typeof(Rigidbody))]
    public class FloatingBody : MonoBehaviour
    {
        [SerializeField] protected LayerMask waterMask = 1 << 4;
        [SerializeField] protected float submergenceOffset = 0.5f;
        [SerializeField, Min(0.1f)] protected float submergenceRange = 1f;
        [SerializeField, Min(0f)] protected float buoyancy = 1f;
        [SerializeField, Range(0f, 10f)] protected float waterDrag = 1f;
        [SerializeField] Vector3 buoyancyOffset;
        [SerializeField] bool floatToSleep;

        protected Rigidbody body;
        protected Vector3 gravity;
        protected float submergence;
        float floatDelay;
        public float Submergence { get; protected set; }

        protected virtual void Awake()
        {
            body = GetComponent<Rigidbody>();
            body.useGravity = false;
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
            gravity = ComplexGravity.GetGravity(body.position);
            ApplyWater();
            body.AddForce(gravity, ForceMode.Acceleration);
        }

        protected virtual void ApplyWater()
        {
            Submergence = submergence;
            if (submergence <= 0f) return;
            float drag = Mathf.Max(0f, 1f - waterDrag * submergence * Time.fixedDeltaTime);
            body.linearVelocity *= drag;
            body.angularVelocity *= drag;
            body.AddForceAtPosition(gravity * -(buoyancy * submergence),
                transform.TransformPoint(buoyancyOffset), ForceMode.Acceleration);
            submergence = 0f;
        }

        void OnTriggerEnter(Collider other)
        {
            if ((waterMask.value & (1 << other.gameObject.layer)) != 0)
                EvaluateSubmergence();
        }

        void OnTriggerStay(Collider other)
        {
            if (!body.IsSleeping() && (waterMask.value & (1 << other.gameObject.layer)) != 0)
                EvaluateSubmergence();
        }

        protected virtual void EvaluateSubmergence()
        {
            Vector3 up = -gravity.normalized;
            if (Physics.Raycast(body.position + up * submergenceOffset, -up,
                out RaycastHit hit, submergenceRange + 1f,
                waterMask, QueryTriggerInteraction.Collide))
                submergence = 1f - hit.distance / submergenceRange;
            else submergence = 1f;
        }
    }
}
