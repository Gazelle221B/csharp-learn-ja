using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    [RequireComponent(typeof(Rigidbody), typeof(SphereCollider))]
    public class PhysicsSphere : MonoBehaviour
    {
        [SerializeField, Range(0f, 100f)] float maxSpeed = 10f;
        [SerializeField, Range(0f, 100f)] float maxAcceleration = 10f;
        [SerializeField, Range(0f, 100f)] float maxAirAcceleration = 1f;
        [SerializeField, Range(0f, 90f)] float maxGroundAngle = 40f;
        [SerializeField, Range(0f, 10f)] float jumpHeight = 2f;
        [SerializeField, Range(0, 5)] int maxAirJumps;
        [SerializeField] bool autoInput = true;

        Rigidbody body;
        InputAction moveAction, jumpAction;
        Vector2 playerInput;
        Vector3 velocity, contactNormal;
        float minGroundDotProduct;
        int groundContactCount, jumpPhase;
        bool desiredJump;

        public bool IsGrounded { get; private set; }
        public Vector3 Velocity => body.linearVelocity;

        void Awake()
        {
            body = GetComponent<Rigidbody>();
            moveAction = MovementInput.CreateMove();
            jumpAction = MovementInput.CreateJump();
            OnValidate();
        }

        void OnValidate()
        {
            minGroundDotProduct = Mathf.Cos(maxGroundAngle * Mathf.Deg2Rad);
        }

        void OnEnable()
        {
            moveAction.Enable();
            jumpAction.Enable();
        }

        void OnDisable()
        {
            moveAction.Disable();
            jumpAction.Disable();
            desiredJump = false;
            playerInput = Vector2.zero;
        }

        void OnDestroy()
        {
            moveAction.Dispose();
            jumpAction.Dispose();
        }

        public void SetInput(Vector2 input, bool jump = false)
        {
            playerInput = Vector2.ClampMagnitude(input, 1f);
            desiredJump |= jump;
        }

        void Update()
        {
            if (autoInput)
                SetInput(moveAction.ReadValue<Vector2>(), jumpAction.WasPressedThisFrame());
        }

        void FixedUpdate()
        {
            velocity = body.linearVelocity;
            IsGrounded = groundContactCount > 0;
            if (IsGrounded)
            {
                jumpPhase = 0;
                contactNormal.Normalize();
            }
            else contactNormal = Vector3.up;

            AdjustVelocity();
            if (desiredJump)
            {
                desiredJump = false;
                Jump();
            }
            body.linearVelocity = velocity;
            groundContactCount = 0;
            contactNormal = Vector3.zero;
        }

        void AdjustVelocity()
        {
            Vector3 xAxis = ProjectOnContactPlane(Vector3.right).normalized;
            Vector3 zAxis = ProjectOnContactPlane(Vector3.forward).normalized;
            float currentX = Vector3.Dot(velocity, xAxis);
            float currentZ = Vector3.Dot(velocity, zAxis);
            float acceleration = IsGrounded ? maxAcceleration : maxAirAcceleration;
            float change = acceleration * Time.fixedDeltaTime;
            float newX = Mathf.MoveTowards(currentX, playerInput.x * maxSpeed, change);
            float newZ = Mathf.MoveTowards(currentZ, playerInput.y * maxSpeed, change);
            velocity += xAxis * (newX - currentX) + zAxis * (newZ - currentZ);
        }

        Vector3 ProjectOnContactPlane(Vector3 vector)
        {
            return vector - contactNormal * Vector3.Dot(vector, contactNormal);
        }

        void Jump()
        {
            if (!IsGrounded && jumpPhase >= maxAirJumps) return;
            if (!IsGrounded) jumpPhase += 1;
            float jumpSpeed = Mathf.Sqrt(-2f * Physics.gravity.y * jumpHeight);
            float alignedSpeed = Vector3.Dot(velocity, contactNormal);
            if (alignedSpeed > 0f) jumpSpeed = Mathf.Max(jumpSpeed - alignedSpeed, 0f);
            velocity += contactNormal * jumpSpeed;
            IsGrounded = false;
        }

        void OnCollisionEnter(Collision collision) => EvaluateCollision(collision);
        void OnCollisionStay(Collision collision) => EvaluateCollision(collision);

        void EvaluateCollision(Collision collision)
        {
            for (int i = 0; i < collision.contactCount; i++)
            {
                Vector3 normal = collision.GetContact(i).normal;
                if (normal.y >= minGroundDotProduct)
                {
                    groundContactCount += 1;
                    contactNormal += normal;
                }
            }
        }
    }
}
