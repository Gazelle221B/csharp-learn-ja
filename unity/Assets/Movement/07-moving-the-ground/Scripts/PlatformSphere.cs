using UnityEngine;

namespace CSharpLearn.Movement
{
    public class PlatformSphere : ComplexGravitySphere
    {
        protected Rigidbody connectedBody, previousConnectedBody;
        protected Vector3 connectionVelocity, connectionWorldPosition, connectionLocalPosition;

        public Vector3 ConnectionVelocity { get; protected set; }
        public Rigidbody ConnectedBody { get; protected set; }

        protected override void UpdateState()
        {
            base.UpdateState();
            UpdateConnection();
        }

        protected void UpdateConnection()
        {
            if (connectedBody != null &&
                (connectedBody.isKinematic || connectedBody.mass >= body.mass))
            {
                UpdateConnectionState();
            }
            ConnectionVelocity = connectionVelocity;
            ConnectedBody = connectedBody;
        }

        void UpdateConnectionState()
        {
            if (connectedBody == previousConnectedBody)
            {
                Vector3 connectionMovement =
                    connectedBody.transform.TransformPoint(connectionLocalPosition) -
                    connectionWorldPosition;
                connectionVelocity = connectionMovement / Time.fixedDeltaTime;
            }
            connectionWorldPosition = body.position;
            connectionLocalPosition = connectedBody.transform.InverseTransformPoint(
                connectionWorldPosition);
        }

        protected override bool SnapToGround()
        {
            if (!base.SnapToGround()) return false;
            connectedBody = groundHit.rigidbody;
            return true;
        }

        protected override void AdjustVelocity()
        {
            Vector3 xAxis = Vector3.ProjectOnPlane(rightAxis, contactNormal).normalized;
            Vector3 zAxis = Vector3.ProjectOnPlane(forwardAxis, contactNormal).normalized;
            Vector3 relativeVelocity = velocity - connectionVelocity;
            float currentX = Vector3.Dot(relativeVelocity, xAxis);
            float currentZ = Vector3.Dot(relativeVelocity, zAxis);
            float acceleration = IsGrounded ? maxAcceleration : maxAirAcceleration;
            float change = acceleration * Time.fixedDeltaTime;
            float newX = Mathf.MoveTowards(currentX, moveInput.x * maxSpeed, change);
            float newZ = Mathf.MoveTowards(currentZ, moveInput.y * maxSpeed, change);
            velocity += xAxis * (newX - currentX) + zAxis * (newZ - currentZ);
        }

        protected override void ClearState()
        {
            base.ClearState();
            connectionVelocity = Vector3.zero;
            previousConnectedBody = connectedBody;
            connectedBody = null;
        }

        protected override void EvaluateCollision(Collision collision)
        {
            float minDot = GetMinDot(collision.gameObject.layer);
            for (int i = 0; i < collision.contactCount; i++)
            {
                Vector3 normal = collision.GetContact(i).normal;
                float upDot = Vector3.Dot(upAxis, normal);
                if (upDot >= minDot)
                {
                    groundContactCount += 1;
                    contactNormal += normal;
                    connectedBody = collision.rigidbody;
                }
                else if (upDot > -0.01f)
                {
                    steepContactCount += 1;
                    steepNormal += normal;
                    if (groundContactCount == 0) connectedBody = collision.rigidbody;
                }
            }
        }
    }
}
