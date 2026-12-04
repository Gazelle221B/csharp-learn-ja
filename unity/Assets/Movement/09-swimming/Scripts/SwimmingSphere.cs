using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Composites;

namespace CSharpLearn.Movement
{
    public class SwimmingSphere : PlatformSphere
    {
        [SerializeField, Range(90f, 180f)] protected float maxClimbAngle = 140f;
        [SerializeField, Min(0f)] protected float maxClimbSpeed = 4f;
        [SerializeField, Min(0f)] protected float maxClimbAcceleration = 40f;
        [SerializeField] protected LayerMask climbMask = ~(1 << 11);
        [SerializeField] protected Material normalMaterial, climbingMaterial, swimmingMaterial;
        [SerializeField] protected LayerMask waterMask = 1 << 4;
        [SerializeField] protected float submergenceOffset = 0.5f;
        [SerializeField, Min(0.1f)] protected float submergenceRange = 1f;
        [SerializeField, Range(0f, 10f)] protected float waterDrag = 1f;
        [SerializeField, Min(0f)] protected float buoyancy = 1f;
        [SerializeField, Range(0.01f, 1f)] protected float swimThreshold = 0.5f;
        [SerializeField, Min(0f)] protected float maxSwimSpeed = 5f;
        [SerializeField, Min(0f)] protected float maxSwimAcceleration = 5f;

        InputAction climbAction, swimAction;
        MeshRenderer meshRenderer;
        protected Vector3 climbNormal, lastClimbNormal, playerInput;
        protected int climbContactCount;
        protected float minClimbDotProduct, submergence, swimInput;
        protected bool desiresClimbing;
        bool useExternalClimbInput, useExternalSwimInput;

        protected bool Climbing => climbContactCount > 0 && stepsSinceLastJump > 2;
        public bool InWater => submergence > 0f;
        public bool Swimming => submergence >= swimThreshold;
        public bool IsClimbing { get; protected set; }
        public bool IsSwimming { get; protected set; }
        public float Submergence { get; protected set; }

        protected override void Awake()
        {
            base.Awake();
            moveAction.ApplyParameterOverride("2DVector:mode", (int)Vector2Composite.Mode.Digital);
            climbAction = ClimbInput.CreateClimb();
            swimAction = SwimInput.CreateSwim();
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
            swimAction.Enable();
        }

        protected override void OnDisable()
        {
            base.OnDisable();
            climbAction.Disable();
            swimAction.Disable();
            desiresClimbing = IsClimbing = IsSwimming = false;
            swimInput = 0f;
        }

        protected override void OnDestroy()
        {
            base.OnDestroy();
            climbAction.Dispose();
            swimAction.Dispose();
        }

        protected override void Update()
        {
            if (!useExternalInput)
            {
                moveInput = moveAction.ReadValue<Vector2>();
                if (!Swimming) jumpRequested |= jumpAction.WasPressedThisFrame();
            }
            if (!useExternalSwimInput) swimInput = swimAction.ReadValue<float>();
            if (Swimming) desiresClimbing = false;
            else if (!useExternalClimbInput) desiresClimbing = climbAction.IsPressed();
            UpdateInputAxes();
            Material material = IsClimbing ? climbingMaterial :
                IsSwimming ? swimmingMaterial : normalMaterial;
            if (meshRenderer != null && material != null) meshRenderer.sharedMaterial = material;
        }

        public void SetClimbInput(bool climb)
        {
            useExternalClimbInput = true;
            desiresClimbing = climb;
        }

        public void SetSwimInput(float vertical)
        {
            useExternalSwimInput = true;
            swimInput = Mathf.Clamp(vertical, -1f, 1f);
        }

        protected override void FixedUpdate()
        {
            Vector3 gravity = GetGravity(body.position, out upAxis);
            UpdateState();
            if (InWater) velocity *= 1f - waterDrag * submergence * Time.fixedDeltaTime;
            playerInput = Vector3.ClampMagnitude(
                new Vector3(moveInput.x, Swimming ? swimInput : 0f, moveInput.y), 1f);
            AdjustVelocity();
            if (jumpRequested)
            {
                jumpRequested = false;
                if (!Swimming) Jump(gravity);
            }
            ApplyGravity(gravity);
            body.linearVelocity = velocity;
            ClearState();
        }

        protected override void UpdateState()
        {
            stepsSinceLastGrounded += 1;
            stepsSinceLastJump += 1;
            velocity = body.linearVelocity;
            bool supported = CheckClimbing() || CheckSwimming() || groundContactCount > 0 ||
                SnapToGround() || CheckSteepContacts();
            IsGrounded = groundContactCount > 0;
            if (supported)
            {
                stepsSinceLastGrounded = 0;
                if (stepsSinceLastJump > 1) jumpPhase = 0;
                contactNormal.Normalize();
            }
            else contactNormal = upAxis;
            IsClimbing = Climbing;
            IsSwimming = Swimming;
            Submergence = submergence;
            UpdateConnection();
        }

        bool CheckClimbing()
        {
            if (!Climbing) return false;
            if (climbContactCount > 1)
            {
                climbNormal.Normalize();
                if (Vector3.Dot(upAxis, climbNormal) >= minGroundDotProduct)
                    climbNormal = lastClimbNormal;
            }
            groundContactCount = 1;
            contactNormal = climbNormal;
            return true;
        }

        bool CheckSwimming()
        {
            if (!Swimming) return false;
            groundContactCount = 0;
            contactNormal = upAxis;
            return true;
        }

        protected void GetMovement(out float acceleration, out float speed,
            out Vector3 xAxis, out Vector3 zAxis)
        {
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
                if (InWater)
                {
                    float swimFactor = Mathf.Min(1f, submergence / swimThreshold);
                    acceleration = Mathf.LerpUnclamped(
                        acceleration, maxSwimAcceleration, swimFactor);
                    speed = Mathf.LerpUnclamped(maxSpeed, maxSwimSpeed, swimFactor);
                }
            }
            xAxis = Vector3.ProjectOnPlane(xAxis, contactNormal).normalized;
            zAxis = Vector3.ProjectOnPlane(zAxis, contactNormal).normalized;
        }

        protected override void AdjustVelocity()
        {
            GetMovement(out float acceleration, out float speed,
                out Vector3 xAxis, out Vector3 zAxis);
            Vector3 relativeVelocity = velocity - connectionVelocity;
            float currentX = Vector3.Dot(relativeVelocity, xAxis);
            float currentZ = Vector3.Dot(relativeVelocity, zAxis);
            float change = acceleration * Time.fixedDeltaTime;
            float newX = Mathf.MoveTowards(currentX, playerInput.x * speed, change);
            float newZ = Mathf.MoveTowards(currentZ, playerInput.z * speed, change);
            velocity += xAxis * (newX - currentX) + zAxis * (newZ - currentZ);
            if (Swimming)
            {
                float currentY = Vector3.Dot(relativeVelocity, upAxis);
                float newY = Mathf.MoveTowards(currentY, playerInput.y * speed, change);
                velocity += upAxis * (newY - currentY);
            }
        }

        protected override void ApplyGravity(Vector3 gravity)
        {
            if (Climbing)
                velocity -= contactNormal * (maxClimbAcceleration * 0.9f * Time.fixedDeltaTime);
            else if (InWater)
                velocity += gravity * ((1f - buoyancy * submergence) * Time.fixedDeltaTime);
            else if (IsGrounded && velocity.sqrMagnitude < 0.01f)
                velocity += contactNormal * (Vector3.Dot(gravity, contactNormal) * Time.fixedDeltaTime);
            else if (desiresClimbing && IsGrounded)
                velocity += (gravity - contactNormal * (maxClimbAcceleration * 0.9f)) *
                    Time.fixedDeltaTime;
            else velocity += gravity * Time.fixedDeltaTime;
        }

        protected override void Jump(Vector3 gravity)
        {
            Vector3 jumpDirection;
            if (IsGrounded) jumpDirection = contactNormal;
            else if (steepContactCount > 0)
            {
                jumpDirection = steepNormal.normalized;
                jumpPhase = 0;
            }
            else if (maxAirJumps > 0 && jumpPhase <= maxAirJumps)
            {
                if (jumpPhase == 0) jumpPhase = 1;
                jumpDirection = upAxis;
            }
            else return;
            stepsSinceLastJump = 0;
            jumpPhase += 1;
            jumpDirection = (jumpDirection + upAxis).normalized;
            float jumpSpeed = Mathf.Sqrt(2f * gravity.magnitude * jumpHeight);
            if (InWater) jumpSpeed *= Mathf.Max(0f, 1f - submergence / swimThreshold);
            float alignedSpeed = Vector3.Dot(velocity, jumpDirection);
            if (alignedSpeed > 0f) jumpSpeed = Mathf.Max(jumpSpeed - alignedSpeed, 0f);
            velocity += jumpDirection * jumpSpeed;
        }

        protected override void ClearState()
        {
            base.ClearState();
            climbContactCount = 0;
            climbNormal = Vector3.zero;
            submergence = 0f;
        }

        protected virtual void OnTriggerEnter(Collider other) => EvaluateWater(other);
        protected virtual void OnTriggerStay(Collider other) => EvaluateWater(other);

        void EvaluateWater(Collider other)
        {
            if ((waterMask.value & (1 << other.gameObject.layer)) == 0) return;
            EvaluateSubmergence(other);
        }

        protected virtual void EvaluateSubmergence(Collider water)
        {
            if (Physics.Raycast(body.position + upAxis * submergenceOffset,
                -upAxis, out RaycastHit hit, submergenceRange + 1f,
                waterMask, QueryTriggerInteraction.Collide))
                submergence = 1f - hit.distance / submergenceRange;
            else submergence = 1f;
            if (Swimming) connectedBody = water.attachedRigidbody;
        }

        protected override void EvaluateCollision(Collision collision)
        {
            if (Swimming) return;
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
