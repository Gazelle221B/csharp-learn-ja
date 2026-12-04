using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    [RequireComponent(typeof(Camera))]
    public class GravityOrbitCamera : MonoBehaviour
    {
        [SerializeField] Transform focus;
        [SerializeField, Range(1f, 20f)] float distance = 5f;
        [SerializeField, Min(0f)] float focusRadius = 1f;
        [SerializeField, Range(0f, 1f)] float focusCentering = 0.5f;
        [SerializeField] Vector2 orbitAngles = new Vector2(30f, 0f);
        [SerializeField, Range(1f, 360f)] float rotationSpeed = 90f;
        [SerializeField, Range(-89f, 89f)] float minVerticalAngle = -30f;
        [SerializeField, Range(-89f, 89f)] float maxVerticalAngle = 60f;
        [SerializeField, Min(0f)] float alignDelay = 5f;
        [SerializeField, Range(0f, 90f)] float alignSmoothRange = 45f;
        [SerializeField] LayerMask obstructionMask = ~((1 << 8) | (1 << 10) | (1 << 2));

        Camera regularCamera;
        InputAction lookAction;
        protected Vector3 focusPoint, previousFocusPoint;
        [SerializeField] protected bool sphericalGravity = true;
        protected Quaternion gravityAlignment = Quaternion.identity;
        Vector2 externalInput;
        float lastManualRotationTime;
        bool useExternalInput, focusInitialized;

        protected virtual void Awake()
        {
            regularCamera = GetComponent<Camera>();
            lookAction = new InputAction("Look", InputActionType.Value,
                expectedControlType: "Vector2");
            lookAction.AddBinding("<Gamepad>/rightStick");
            lookAction.AddCompositeBinding("2DVector")
                .With("Up", "<Keyboard>/i").With("Down", "<Keyboard>/k")
                .With("Left", "<Keyboard>/j").With("Right", "<Keyboard>/l");
            lastManualRotationTime = Time.unscaledTime;
            if (focus != null) InitializeFocus();
        }

        void OnEnable() => lookAction.Enable();
        void OnDisable() => lookAction.Disable();
        void OnDestroy() => lookAction.Dispose();

        void OnValidate()
        {
            maxVerticalAngle = Mathf.Max(maxVerticalAngle, minVerticalAngle);
        }

        public void SetInput(Vector2 input)
        {
            useExternalInput = true;
            externalInput = Vector2.ClampMagnitude(input, 1f);
        }

        void InitializeFocus()
        {
            focusPoint = previousFocusPoint = focus.position;
            focusInitialized = true;
        }

        void LateUpdate()
        {
            if (focus == null) return;
            if (!focusInitialized) InitializeFocus();
            UpdateGravityAlignment();
            UpdateFocusPoint();
            if (!ManualRotation()) AutomaticRotation();
            orbitAngles.x = Mathf.Clamp(orbitAngles.x, minVerticalAngle, maxVerticalAngle);
            orbitAngles.y = Mathf.Repeat(orbitAngles.y, 360f);
            Quaternion lookRotation = gravityAlignment * Quaternion.Euler(orbitAngles.x, orbitAngles.y, 0f);
            Vector3 lookDirection = lookRotation * Vector3.forward;
            Vector3 lookPosition = focusPoint - lookDirection * distance;

            Vector3 nearOffset = lookDirection * regularCamera.nearClipPlane;
            Vector3 castFrom = focus.position;
            Vector3 castLine = lookPosition + nearOffset - castFrom;
            float castDistance = castLine.magnitude;
            if (castDistance > 0f && Physics.BoxCast(castFrom, GetNearPlaneHalfExtents(),
                castLine / castDistance, out RaycastHit hit, lookRotation,
                castDistance, obstructionMask, QueryTriggerInteraction.Ignore))
            {
                lookPosition = castFrom + castLine / castDistance * hit.distance - nearOffset;
            }
            transform.SetPositionAndRotation(lookPosition, lookRotation);
        }

        protected virtual void UpdateGravityAlignment()
        {
            gravityAlignment = Quaternion.FromToRotation(gravityAlignment * Vector3.up,
                CustomGravity.GetUpAxis(focusPoint, sphericalGravity)) * gravityAlignment;
        }

        void UpdateFocusPoint()
        {
            previousFocusPoint = focusPoint;
            Vector3 target = focus.position;
            float separation = Vector3.Distance(target, focusPoint);
            float t = 0f;
            if (focusRadius > 0f)
            {
                t = Mathf.Pow(1f - focusCentering, Time.unscaledDeltaTime);
                if (separation > focusRadius) t = Mathf.Min(t, focusRadius / separation);
            }
            focusPoint = Vector3.Lerp(target, focusPoint, t);
        }

        bool ManualRotation()
        {
            Vector2 input = useExternalInput ? externalInput : lookAction.ReadValue<Vector2>();
            if (input.sqrMagnitude < 0.000001f) return false;
            orbitAngles += new Vector2(-input.y, input.x) * rotationSpeed * Time.unscaledDeltaTime;
            lastManualRotationTime = Time.unscaledTime;
            return true;
        }

        void AutomaticRotation()
        {
            if (Time.unscaledTime - lastManualRotationTime < alignDelay) return;
            Vector3 movement = Quaternion.Inverse(gravityAlignment) * (focusPoint - previousFocusPoint);
            movement.y = 0f;
            if (movement.sqrMagnitude < 0.0001f) return;
            float heading = Mathf.Atan2(movement.x, movement.z) * Mathf.Rad2Deg;
            float delta = Mathf.Abs(Mathf.DeltaAngle(orbitAngles.y, heading));
            float change = rotationSpeed * Mathf.Min(Time.unscaledDeltaTime, movement.sqrMagnitude);
            if (alignSmoothRange > 0f)
            {
                float nearAlignment = Mathf.Min(delta, 180f - delta);
                change *= Mathf.Min(1f, nearAlignment / alignSmoothRange);
            }
            orbitAngles.y = Mathf.MoveTowardsAngle(orbitAngles.y, heading, change);
        }

        Vector3 GetNearPlaneHalfExtents()
        {
            float halfHeight = regularCamera.nearClipPlane *
                Mathf.Tan(0.5f * regularCamera.fieldOfView * Mathf.Deg2Rad);
            return new Vector3(halfHeight * regularCamera.aspect, halfHeight, 0f);
        }
    }
}
