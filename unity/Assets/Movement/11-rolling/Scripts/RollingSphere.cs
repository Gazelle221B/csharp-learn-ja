using UnityEngine;

namespace CSharpLearn.Movement
{
    public class RollingSphere : ReactiveSphere
    {
        [SerializeField] Transform ball;
        [SerializeField, Min(0.1f)] float ballRadius = 0.5f;
        [SerializeField, Min(0f)] float ballAlignSpeed = 180f;
        [SerializeField, Min(0f)] float ballAirRotation = 0.5f;
        [SerializeField, Min(0f)] float ballSwimRotation = 2f;

        MeshRenderer ballRenderer;
        Vector3 lastContactNormal = Vector3.up, lastSteepNormal;
        Vector3 lastConnectionVelocity;
        Rigidbody lastConnectedBody, lastPreviousConnectedBody;
        bool lastOnSteep;

        protected override void Update()
        {
            base.Update();
            UpdateBall(Time.deltaTime);
        }

        protected override void AdjustVelocity()
        {
            GetMovement(out float acceleration, out float speed,
                out Vector3 xAxis, out Vector3 zAxis);
            Vector3 relativeVelocity = velocity - connectionVelocity;
            Vector3 adjustment;
            adjustment.x = playerInput.x * speed - Vector3.Dot(relativeVelocity, xAxis);
            adjustment.z = playerInput.z * speed - Vector3.Dot(relativeVelocity, zAxis);
            adjustment.y = Swimming
                ? playerInput.y * speed - Vector3.Dot(relativeVelocity, upAxis) : 0f;
            adjustment = Vector3.ClampMagnitude(adjustment, acceleration * Time.fixedDeltaTime);
            velocity += xAxis * adjustment.x + zAxis * adjustment.z;
            if (Swimming) velocity += upAxis * adjustment.y;
        }

        protected override void ClearState()
        {
            lastContactNormal = contactNormal;
            lastSteepNormal = steepNormal;
            lastOnSteep = steepContactCount > 0;
            lastConnectionVelocity = connectionVelocity;
            lastConnectedBody = connectedBody;
            lastPreviousConnectedBody = previousConnectedBody;
            base.ClearState();
        }

        public void UpdateBall(float deltaTime)
        {
            if (ball == null) return;
            if (ballRenderer == null) ballRenderer = ball.GetComponent<MeshRenderer>();

            Material material = normalMaterial;
            Vector3 rotationPlaneNormal = lastContactNormal;
            float rotationFactor = 1f;
            if (IsClimbing) material = climbingMaterial;
            else if (IsSwimming)
            {
                material = swimmingMaterial;
                rotationFactor = ballSwimRotation;
            }
            else if (!IsGrounded)
            {
                if (lastOnSteep)
                    rotationPlaneNormal = lastSteepNormal;
                else rotationFactor = ballAirRotation;
            }
            if (ballRenderer != null && material != null) ballRenderer.sharedMaterial = material;

            Vector3 movement = (body.linearVelocity - lastConnectionVelocity) * deltaTime;
            movement -= rotationPlaneNormal * Vector3.Dot(movement, rotationPlaneNormal);
            float distance = movement.magnitude;
            Quaternion rotation = ball.localRotation;
            if (lastConnectedBody != null && lastConnectedBody == lastPreviousConnectedBody)
            {
                rotation = Quaternion.Euler(lastConnectedBody.angularVelocity *
                    (Mathf.Rad2Deg * deltaTime)) * rotation;
                if (distance < 0.001f)
                {
                    ball.localRotation = rotation;
                    return;
                }
            }
            else if (distance < 0.001f) return;

            float angle = distance * rotationFactor * (180f / Mathf.PI) / ballRadius;
            Vector3 rotationAxis = Vector3.Cross(rotationPlaneNormal, movement / distance);
            rotation = Quaternion.Euler(rotationAxis * angle) * rotation;
            if (ballAlignSpeed > 0f)
                rotation = AlignBallRotation(rotationAxis, rotation, distance);
            ball.localRotation = rotation;
        }

        Quaternion AlignBallRotation(Vector3 rotationAxis, Quaternion rotation, float traveledDistance)
        {
            Vector3 ballAxis = ball.up;
            float dot = Mathf.Clamp(Vector3.Dot(ballAxis, rotationAxis), -1f, 1f);
            float angle = Mathf.Acos(dot) * Mathf.Rad2Deg;
            float maxAngle = ballAlignSpeed * traveledDistance;
            Quaternion newAlignment = Quaternion.FromToRotation(ballAxis, rotationAxis) * rotation;
            if (angle <= maxAngle) return newAlignment;
            return Quaternion.SlerpUnclamped(rotation, newAlignment, maxAngle / angle);
        }
    }
}
