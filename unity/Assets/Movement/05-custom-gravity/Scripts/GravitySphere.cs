using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    [RequireComponent(typeof(Rigidbody), typeof(SphereCollider))]
    public class GravitySphere : MonoBehaviour
    {
        [SerializeField, Min(0f)] protected float maxSpeed = 10f;
        [SerializeField, Min(0f)] protected float maxAcceleration = 10f;
        [SerializeField, Min(0f)] protected float maxAirAcceleration = 1f;
        [SerializeField, Range(0f, 89f)] protected float maxGroundAngle = 25f;
        [SerializeField, Range(0f, 89f)] protected float maxStairsAngle = 50f;
        [SerializeField, Min(0f)] protected float jumpHeight = 2f;
        [SerializeField, Range(0, 5)] protected int maxAirJumps;
        [SerializeField, Min(0f)] protected float maxSnapSpeed = 12f;
        [SerializeField, Min(0f)] protected float probeDistance = 1f;
        [SerializeField] protected LayerMask probeMask = ~((1 << 8) | (1 << 10) | (1 << 2));
        [SerializeField] protected LayerMask stairsMask = 1 << 9;

        protected Rigidbody body;
        protected InputAction moveAction, jumpAction;
        protected Vector2 moveInput;
        protected Vector3 velocity, contactNormal, steepNormal;
        protected int groundContactCount, steepContactCount, jumpPhase;
        protected int stepsSinceLastGrounded = 3, stepsSinceLastJump = 3;
        protected float minGroundDotProduct, minStairsDotProduct;
        protected bool jumpRequested, useExternalInput;

        public bool IsGrounded { get; protected set; }
        public Vector3 UpAxis => upAxis;
        [SerializeField] protected bool sphericalGravity = true;
        [SerializeField] protected Transform inputSpace;
        protected Vector3 upAxis = Vector3.up, rightAxis = Vector3.right, forwardAxis = Vector3.forward;
        protected RaycastHit groundHit;

        protected virtual void Awake()
        {
            body = GetComponent<Rigidbody>();
            body.useGravity = false;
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

        protected virtual void OnValidate()
        {
            minGroundDotProduct = Mathf.Cos(maxGroundAngle * Mathf.Deg2Rad);
            minStairsDotProduct = Mathf.Cos(maxStairsAngle * Mathf.Deg2Rad);
        }

        protected virtual void Update()
        {
            if (!useExternalInput)
            {
                moveInput = Vector2.ClampMagnitude(moveAction.ReadValue<Vector2>(), 1f);
                jumpRequested |= jumpAction.WasPressedThisFrame();
            }
            UpdateInputAxes();
        }

        public void SetInput(Vector2 movement, bool jump = false)
        {
            useExternalInput = true;
            moveInput = Vector2.ClampMagnitude(movement, 1f);
            jumpRequested |= jump;
        }

        protected virtual Vector3 GetGravity(Vector3 position, out Vector3 up)
        {
            return CustomGravity.GetGravity(position, out up, sphericalGravity);
        }

        protected void UpdateInputAxes()
        {
            rightAxis = ProjectDirectionOnPlane(inputSpace ? inputSpace.right : Vector3.right, upAxis);
            forwardAxis = ProjectDirectionOnPlane(inputSpace ? inputSpace.forward : Vector3.forward, upAxis);
        }

        protected static Vector3 ProjectDirectionOnPlane(Vector3 direction, Vector3 normal)
        {
            return (direction - normal * Vector3.Dot(direction, normal)).normalized;
        }

        protected virtual void FixedUpdate()
        {
            Vector3 gravity = GetGravity(body.position, out upAxis);
            UpdateState();
            AdjustVelocity();
            if (jumpRequested)
            {
                jumpRequested = false;
                Jump(gravity);
            }
            ApplyGravity(gravity);
            body.linearVelocity = velocity;
            ClearState();
        }

        protected virtual void ApplyGravity(Vector3 gravity)
        {
            velocity += gravity * Time.fixedDeltaTime;
        }

        protected virtual void ClearState()
        {
            groundContactCount = steepContactCount = 0;
            contactNormal = steepNormal = Vector3.zero;
        }

        protected virtual void UpdateState()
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
            else contactNormal = upAxis;
        }

        protected virtual bool SnapToGround()
        {
            if (stepsSinceLastGrounded > 1 || stepsSinceLastJump <= 2) return false;
            float speed = velocity.magnitude;
            if (speed > maxSnapSpeed) return false;
            if (!Physics.Raycast(body.position, -upAxis, out RaycastHit hit,
                probeDistance, probeMask, QueryTriggerInteraction.Ignore)) return false;
            if (Vector3.Dot(upAxis, hit.normal) < GetMinDot(hit.collider.gameObject.layer)) return false;

            groundHit = hit;
            groundContactCount = 1;
            contactNormal = hit.normal;
            float leavingSpeed = Vector3.Dot(velocity, hit.normal);
            if (leavingSpeed > 0f)
            {
                velocity = (velocity - hit.normal * leavingSpeed).normalized * speed;
            }
            return true;
        }

        protected bool CheckSteepContacts()
        {
            if (steepContactCount <= 1) return false;
            steepNormal.Normalize();
            if (Vector3.Dot(upAxis, steepNormal) < minGroundDotProduct) return false;
            groundContactCount = 1;
            contactNormal = steepNormal;
            return true;
        }

        protected virtual void AdjustVelocity()
        {
            Vector3 desired = new Vector3(moveInput.x, 0f, moveInput.y) * maxSpeed;
            Vector3 xAxis = ProjectDirectionOnPlane(rightAxis, contactNormal);
            Vector3 zAxis = ProjectDirectionOnPlane(forwardAxis, contactNormal);
            float currentX = Vector3.Dot(velocity, xAxis);
            float currentZ = Vector3.Dot(velocity, zAxis);
            float acceleration = IsGrounded ? maxAcceleration : maxAirAcceleration;
            float change = acceleration * Time.fixedDeltaTime;
            float newX = Mathf.MoveTowards(currentX, desired.x, change);
            float newZ = Mathf.MoveTowards(currentZ, desired.z, change);
            velocity += xAxis * (newX - currentX) + zAxis * (newZ - currentZ);
        }

        protected virtual void Jump(Vector3 gravity)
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
            float alignedSpeed = Vector3.Dot(velocity, jumpDirection);
            if (alignedSpeed > 0f) jumpSpeed = Mathf.Max(jumpSpeed - alignedSpeed, 0f);
            velocity += jumpDirection * jumpSpeed;
        }

        protected float GetMinDot(int layer)
        {
            return (stairsMask.value & (1 << layer)) == 0
                ? minGroundDotProduct : minStairsDotProduct;
        }

        protected virtual void OnCollisionEnter(Collision collision) => EvaluateCollision(collision);
        protected virtual void OnCollisionStay(Collision collision) => EvaluateCollision(collision);

        protected virtual void EvaluateCollision(Collision collision)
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
                }
                else if (upDot > -0.01f)
                {
                    steepContactCount += 1;
                    steepNormal += normal;
                }
            }
        }
    }
}
