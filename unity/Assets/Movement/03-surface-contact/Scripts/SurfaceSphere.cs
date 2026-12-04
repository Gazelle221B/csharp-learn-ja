using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    [RequireComponent(typeof(Rigidbody), typeof(SphereCollider))]
    public class SurfaceSphere : MonoBehaviour
    {
        [SerializeField, Min(0f)] protected float maxSpeed = 10f;
        [SerializeField, Min(0f)] float maxAcceleration = 10f;
        [SerializeField, Min(0f)] float maxAirAcceleration = 1f;
        [SerializeField, Range(0f, 89f)] float maxGroundAngle = 25f;
        [SerializeField, Range(0f, 89f)] float maxStairsAngle = 50f;
        [SerializeField, Min(0f)] float jumpHeight = 2f;
        [SerializeField, Range(0, 5)] int maxAirJumps;
        [SerializeField, Min(0f)] float maxSnapSpeed = 12f;
        [SerializeField, Min(0f)] float probeDistance = 1f;
        [SerializeField] LayerMask probeMask = ~((1 << 8) | (1 << 10) | (1 << 2));
        [SerializeField] LayerMask stairsMask = 1 << 9;

        Rigidbody body;
        InputAction moveAction, jumpAction;
        Vector2 moveInput;
        Vector3 velocity, contactNormal, steepNormal;
        int groundContactCount, steepContactCount, jumpPhase;
        int stepsSinceLastGrounded = 3, stepsSinceLastJump = 3;
        float minGroundDotProduct, minStairsDotProduct;
        bool jumpRequested, useExternalInput;

        public bool IsGrounded { get; private set; }

        protected virtual void Awake()
        {
            body = GetComponent<Rigidbody>();
            moveAction = MovementInput.CreateMove();
            jumpAction = MovementInput.CreateJump();
            OnValidate();
        }

        protected virtual void OnEnable()
        {
            moveAction.Enable();
            jumpAction.Enable();
        }

        protected virtual void OnDisable()
        {
            moveAction.Disable();
            jumpAction.Disable();
            moveInput = Vector2.zero;
            jumpRequested = false;
        }

        protected virtual void OnDestroy()
        {
            moveAction.Dispose();
            jumpAction.Dispose();
        }

        void OnValidate()
        {
            minGroundDotProduct = Mathf.Cos(maxGroundAngle * Mathf.Deg2Rad);
            minStairsDotProduct = Mathf.Cos(maxStairsAngle * Mathf.Deg2Rad);
        }

        protected virtual void Update()
        {
            if (useExternalInput) return;
            moveInput = Vector2.ClampMagnitude(moveAction.ReadValue<Vector2>(), 1f);
            jumpRequested |= jumpAction.WasPressedThisFrame();
        }

        public void SetInput(Vector2 movement, bool jump = false)
        {
            useExternalInput = true;
            moveInput = Vector2.ClampMagnitude(movement, 1f);
            jumpRequested |= jump;
        }

        protected virtual Vector3 GetDesiredVelocity(Vector2 input)
        {
            return new Vector3(input.x, 0f, input.y) * maxSpeed;
        }

        protected virtual void FixedUpdate()
        {
            UpdateState();
            AdjustVelocity();
            if (jumpRequested)
            {
                jumpRequested = false;
                Jump();
            }
            body.linearVelocity = velocity;
            groundContactCount = steepContactCount = 0;
            contactNormal = steepNormal = Vector3.zero;
        }

        void UpdateState()
        {
            stepsSinceLastGrounded += 1;
            stepsSinceLastJump += 1;
            velocity = body.linearVelocity;
            IsGrounded = groundContactCount > 0 || SnapToGround() || CheckSteepContacts();
            if (IsGrounded)
            {
                stepsSinceLastGrounded = 0;
                if (stepsSinceLastJump > 1) jumpPhase = 0;
                contactNormal.Normalize();
            }
            else contactNormal = Vector3.up;
        }

        bool SnapToGround()
        {
            if (stepsSinceLastGrounded > 1 || stepsSinceLastJump <= 2) return false;
            float speed = velocity.magnitude;
            if (speed > maxSnapSpeed) return false;
            if (!Physics.Raycast(body.position, Vector3.down, out RaycastHit hit,
                probeDistance, probeMask, QueryTriggerInteraction.Ignore)) return false;
            if (hit.normal.y < GetMinDot(hit.collider.gameObject.layer)) return false;

            groundContactCount = 1;
            contactNormal = hit.normal;
            float leavingSpeed = Vector3.Dot(velocity, hit.normal);
            if (leavingSpeed > 0f)
            {
                velocity = (velocity - hit.normal * leavingSpeed).normalized * speed;
            }
            return true;
        }

        bool CheckSteepContacts()
        {
            if (steepContactCount <= 1) return false;
            steepNormal.Normalize();
            if (steepNormal.y < minGroundDotProduct) return false;
            groundContactCount = 1;
            contactNormal = steepNormal;
            return true;
        }

        void AdjustVelocity()
        {
            Vector3 desired = GetDesiredVelocity(moveInput);
            Vector3 xAxis = Vector3.ProjectOnPlane(Vector3.right, contactNormal).normalized;
            Vector3 zAxis = Vector3.ProjectOnPlane(Vector3.forward, contactNormal).normalized;
            float currentX = Vector3.Dot(velocity, xAxis);
            float currentZ = Vector3.Dot(velocity, zAxis);
            float acceleration = IsGrounded ? maxAcceleration : maxAirAcceleration;
            float change = acceleration * Time.fixedDeltaTime;
            float newX = Mathf.MoveTowards(currentX, desired.x, change);
            float newZ = Mathf.MoveTowards(currentZ, desired.z, change);
            velocity += xAxis * (newX - currentX) + zAxis * (newZ - currentZ);
        }

        void Jump()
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
                jumpDirection = Vector3.up;
            }
            else return;

            stepsSinceLastJump = 0;
            jumpPhase += 1;
            jumpDirection = (jumpDirection + Vector3.up).normalized;
            float jumpSpeed = Mathf.Sqrt(-2f * Physics.gravity.y * jumpHeight);
            float alignedSpeed = Vector3.Dot(velocity, jumpDirection);
            if (alignedSpeed > 0f) jumpSpeed = Mathf.Max(jumpSpeed - alignedSpeed, 0f);
            velocity += jumpDirection * jumpSpeed;
        }

        float GetMinDot(int layer)
        {
            return (stairsMask.value & (1 << layer)) == 0
                ? minGroundDotProduct : minStairsDotProduct;
        }

        protected virtual void OnCollisionEnter(Collision collision) => EvaluateCollision(collision);
        protected virtual void OnCollisionStay(Collision collision) => EvaluateCollision(collision);

        void EvaluateCollision(Collision collision)
        {
            float minDot = GetMinDot(collision.gameObject.layer);
            for (int i = 0; i < collision.contactCount; i++)
            {
                Vector3 normal = collision.GetContact(i).normal;
                if (normal.y >= minDot)
                {
                    groundContactCount += 1;
                    contactNormal += normal;
                }
                else if (normal.y > -0.01f)
                {
                    steepContactCount += 1;
                    steepNormal += normal;
                }
            }
        }
    }
}
