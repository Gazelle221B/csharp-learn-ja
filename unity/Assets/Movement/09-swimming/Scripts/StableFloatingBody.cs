using UnityEngine;

namespace CSharpLearn.Movement
{
    public class StableFloatingBody : FloatingBody
    {
        [SerializeField] Vector3[] buoyancyOffsets = {
            new Vector3(-0.4f, 0f, -0.4f), new Vector3(-0.4f, 0f, 0.4f),
            new Vector3(0.4f, 0f, -0.4f), new Vector3(0.4f, 0f, 0.4f)
        };
        [SerializeField] bool safeFloating;
        float[] submergences;

        protected override void Awake()
        {
            base.Awake();
            submergences = new float[buoyancyOffsets.Length];
        }

        protected override void ApplyWater()
        {
            if (buoyancyOffsets.Length == 0) return;
            float dragFactor = waterDrag * Time.fixedDeltaTime / buoyancyOffsets.Length;
            float buoyancyFactor = -buoyancy / buoyancyOffsets.Length;
            float total = 0f;
            for (int i = 0; i < buoyancyOffsets.Length; i++)
            {
                if (submergences[i] <= 0f) continue;
                total += submergences[i];
                float drag = Mathf.Max(0f, 1f - dragFactor * submergences[i]);
                body.linearVelocity *= drag;
                body.angularVelocity *= drag;
                body.AddForceAtPosition(gravity * (buoyancyFactor * submergences[i]),
                    transform.TransformPoint(buoyancyOffsets[i]), ForceMode.Acceleration);
                submergences[i] = 0f;
            }
            Submergence = total / buoyancyOffsets.Length;
        }

        protected override void EvaluateSubmergence()
        {
            Vector3 down = gravity.normalized;
            Vector3 offset = down * -submergenceOffset;
            for (int i = 0; i < buoyancyOffsets.Length; i++)
            {
                Vector3 point = offset + transform.TransformPoint(buoyancyOffsets[i]);
                if (Physics.Raycast(point, down, out RaycastHit hit,
                    submergenceRange + 1f, waterMask, QueryTriggerInteraction.Collide))
                    submergences[i] = 1f - hit.distance / submergenceRange;
                else if (!safeFloating || Physics.CheckSphere(point, 0.01f,
                    waterMask, QueryTriggerInteraction.Collide))
                    submergences[i] = 1f;
            }
        }
    }
}
