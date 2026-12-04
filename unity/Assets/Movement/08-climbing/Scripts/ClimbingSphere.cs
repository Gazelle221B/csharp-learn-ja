using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    public class ClimbingSphere : PlatformSphere
    {
        [SerializeField, Range(90f, 180f)] float maxClimbAngle = 140f;
        [SerializeField, Min(0f)] float maxClimbSpeed = 2f;
        [SerializeField, Min(0f)] float maxClimbAcceleration = 20f;
        [SerializeField] LayerMask climbMask = ~(1 << 11);
        [SerializeField] Material normalMaterial, climbingMaterial;

        InputAction climbAction;
        MeshRenderer meshRenderer;
        Vector3 climbNormal, lastClimbNormal;
        int climbContactCount;
        float minClimbDotProduct;
        bool desiresClimbing, useExternalClimbInput;

        bool Climbing => climbContactCount > 0 && stepsSinceLastJump > 2;
        public bool IsClimbing { get; private set; }

        protected override void Awake()
        {
            base.Awake();
            climbAction = ClimbInput.CreateClimb();
            meshRenderer = GetComponent<MeshRenderer>();
        }

        protected override void OnValidate()
        {
            base.OnValidate();
            minClimbDotProduct = Mathf.Cos(maxClimbAngle * Mathf.Deg2Rad);
        }

        protected override void OnEnable()
        {
            base.OnEnable();
            climbAction.Enable();
        }

        protected override void OnDisable()
        {
            base.OnDisable();
            climbAction.Disable();
            desiresClimbing = false;
            IsClimbing = false;
        }

        protected override void OnDestroy()
        {
            base.OnDestroy();
            climbAction.Dispose();
        }

        protected override void Update()
        {
            base.Update();
            if (!useExternalClimbInput) desiresClimbing = climbAction.IsPressed();
            Material material = IsClimbing ? climbingMaterial : normalMaterial;
            if (meshRenderer != null && material != null) meshRenderer.sharedMaterial = material;
        }

        public void SetClimbInput(bool climb)
        {
            useExternalClimbInput = true;
            desiresClimbing = climb;
        }

        protected override void UpdateState()
        {
            stepsSinceLastGrounded += 1;
            stepsSinceLastJump += 1;
            velocity = body.linearVelocity;
            IsGrounded = CheckClimbing() || groundContactCount > 0 ||
                SnapToGround() || CheckSteepContacts();
            if (IsGrounded)
            {
                stepsSinceLastGrounded = 0;
                if (stepsSinceLastJump > 1) jumpPhase = 0;
                contactNormal.Normalize();
            }
            else contactNormal = upAxis;
            IsClimbing = Climbing;
            UpdateConnection();
        }

        bool CheckClimbing()
        {
            if (!Climbing) return false;
            if (climbContactCount > 1)
            {
                climbNormal.Normalize();
                if (Vector3.Dot(upAxis, climbNormal) >= minGroundDotProduct)
                {
                    climbNormal = lastClimbNormal;
                }
            }
            groundContactCount = 1;
            contactNormal = climbNormal;
            return true;
        }

        protected override void AdjustVelocity()
        {
            float acceleration, speed;
            Vector3 xAxis, zAxis;
            if (Climbing)
            {
                acceleration = maxClimbAcceleration;
                speed = maxClimbSpeed;
                xAxis = Vector3.Cross(contactNormal, upAxis);
                zAxis = upAxis;
            }
            else
            {
                acceleration = IsGrounded ? maxAcceleration : maxAirAcceleration;
                speed = IsGrounded && desiresClimbing ? maxClimbSpeed : maxSpeed;
                xAxis = rightAxis;
                zAxis = forwardAxis;
            }
            xAxis = Vector3.ProjectOnPlane(xAxis, contactNormal).normalized;
            zAxis = Vector3.ProjectOnPlane(zAxis, contactNormal).normalized;
            Vector3 relativeVelocity = velocity - connectionVelocity;
            float currentX = Vector3.Dot(relativeVelocity, xAxis);
            float currentZ = Vector3.Dot(relativeVelocity, zAxis);
            float change = acceleration * Time.fixedDeltaTime;
            float newX = Mathf.MoveTowards(currentX, moveInput.x * speed, change);
            float newZ = Mathf.MoveTowards(currentZ, moveInput.y * speed, change);
            velocity += xAxis * (newX - currentX) + zAxis * (newZ - currentZ);
        }

        protected override void ApplyGravity(Vector3 gravity)
        {
            if (Climbing)
            {
                velocity -= contactNormal * (maxClimbAcceleration * 0.9f * Time.fixedDeltaTime);
            }
            else if (IsGrounded && velocity.sqrMagnitude < 0.01f)
            {
                velocity += contactNormal *
                    (Vector3.Dot(gravity, contactNormal) * Time.fixedDeltaTime);
            }
            else if (desiresClimbing && IsGrounded)
            {
                velocity += (gravity - contactNormal * (maxClimbAcceleration * 0.9f)) *
                    Time.fixedDeltaTime;
            }
            else velocity += gravity * Time.fixedDeltaTime;
        }

        protected override void ClearState()
        {
            base.ClearState();
            climbContactCount = 0;
            climbNormal = Vector3.zero;
        }

        protected override void EvaluateCollision(Collision collision)
        {
            int layer = collision.gameObject.layer;
            float minDot = GetMinDot(layer);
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
                else
                {
                    if (upDot > -0.01f)
                    {
                        steepContactCount += 1;
                        steepNormal += normal;
                        if (groundContactCount == 0) connectedBody = collision.rigidbody;
                    }
                    if (desiresClimbing && upDot >= minClimbDotProduct &&
                        (climbMask.value & (1 << layer)) != 0)
                    {
                        climbContactCount += 1;
                        climbNormal += normal;
                        lastClimbNormal = normal;
                        connectedBody = collision.rigidbody;
                    }
                }
            }
        }
    }
}
