using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    public class SlidingSphere : MonoBehaviour
    {
        [SerializeField, Range(0f, 100f)] float maxSpeed = 10f;
        [SerializeField, Range(0f, 100f)] float maxAcceleration = 10f;
        [SerializeField, Range(0f, 1f)] float bounciness = 0.5f;
        [SerializeField] Rect allowedArea = new Rect(-4.5f, -4.5f, 9f, 9f);
        [SerializeField] bool autoInput = true;

        InputAction moveAction;
        Vector2 playerInput;
        Vector3 velocity;

        public Vector3 Velocity => velocity;

        void Awake()
        {
            moveAction = MovementInput.CreateMove();
        }

        void OnEnable() => moveAction.Enable();
        void OnDisable() => moveAction.Disable();
        void OnDestroy() => moveAction.Dispose();

        public void SetInput(Vector2 input)
        {
            playerInput = Vector2.ClampMagnitude(input, 1f);
        }

        void Update()
        {
            if (autoInput) SetInput(moveAction.ReadValue<Vector2>());
            Vector3 desiredVelocity =
                new Vector3(playerInput.x, 0f, playerInput.y) * maxSpeed;
            float change = maxAcceleration * Time.deltaTime;
            velocity.x = Mathf.MoveTowards(velocity.x, desiredVelocity.x, change);
            velocity.z = Mathf.MoveTowards(velocity.z, desiredVelocity.z, change);
            Vector3 position = transform.localPosition + velocity * Time.deltaTime;

            if (position.x < allowedArea.xMin)
            {
                position.x = allowedArea.xMin;
                velocity.x = -velocity.x * bounciness;
            }
            else if (position.x > allowedArea.xMax)
            {
                position.x = allowedArea.xMax;
                velocity.x = -velocity.x * bounciness;
            }
            if (position.z < allowedArea.yMin)
            {
                position.z = allowedArea.yMin;
                velocity.z = -velocity.z * bounciness;
            }
            else if (position.z > allowedArea.yMax)
            {
                position.z = allowedArea.yMax;
                velocity.z = -velocity.z * bounciness;
            }
            transform.localPosition = position;
        }
    }
}
