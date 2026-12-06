using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.EventSystems;
namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexMapCamera : MonoBehaviour
    {
        public HexGrid Grid { get; private set; }
        public Camera Camera { get; private set; }
        public Transform Swivel { get; private set; }
        public Transform Stick { get; private set; }
        public float Zoom { get; private set; } = 0.5f;
        public bool Locked { get; set; }
        float framedAspect;
        public float RotationAngle { get; private set; }
        public void Initialize(HexGrid grid)
        {
            Grid = grid;
            grid.MapChanged += ValidatePosition;
            Swivel = new GameObject("Swivel").transform;
            Swivel.SetParent(transform, false);
            Stick = new GameObject("Stick").transform;
            Stick.SetParent(Swivel, false);
            var cameraObject = new GameObject("Hex Camera", typeof(Camera));
            cameraObject.transform.SetParent(Stick, false);
            cameraObject.tag = "MainCamera";
            Camera = cameraObject.GetComponent<Camera>();
            Camera.nearClipPlane = 0.1f;
            Camera.farClipPlane = 1500f;
            Camera.clearFlags = CameraClearFlags.SolidColor;
            Camera.backgroundColor = new Color(0.035f, 0.055f, 0.09f);
            transform.localPosition = new Vector3((Grid.Width - 0.5f) * HexMetrics.InnerRadius, 0, (Grid.Height - 1) * 7.5f);
            AdjustZoom(0);
            ValidatePosition();
        }
        public void AdjustZoom(float delta)
        {
            Zoom = Mathf.Clamp01(Zoom + delta);
            Swivel.localRotation = Quaternion.Euler(Mathf.Lerp(90, 45, Zoom), 0, 0);
            FitZoom();
        }

        void FitZoom()
        {
            float distance = Mathf.Lerp(250, 45, Zoom);
            framedAspect = Camera.aspect;
            if (Grid.Wrapping && Grid.ChunkCountX > 1)
            {
                // The farthest column can change sides as the camera moves. Keep
                // the view inside the part that is available on either side.
                Quaternion rotation = transform.localRotation * Swivel.localRotation;
                Vector3 eye = rotation * Vector3.back;
                float vertical = Mathf.Tan(Camera.fieldOfView * 0.5f * Mathf.Deg2Rad);
                float horizontal = vertical * framedAspect;
                float xPerUnit = 0f;
                for (int y = -1; y <= 1; y += 2)
                for (int x = -1; x <= 1; x += 2)
                {
                    Vector3 ray = rotation * new Vector3(x * horizontal, y * vertical, 1f);
                    xPerUnit = Mathf.Max(xPerUnit, Mathf.Abs(eye.x - ray.x * eye.y / ray.y));
                }
                float margin = (HexMetrics.ChunkSizeX * 0.5f + 1f) * HexMetrics.InnerDiameter;
                distance = Mathf.Min(distance, (Grid.WrapWidth * 0.5f - margin) / xPerUnit);
            }
            Stick.localPosition = Vector3.back * distance;
        }
        public void AdjustRotation(float delta, float seconds)
        {
            if (delta == 0f) return;
            RotationAngle = Mathf.Repeat(RotationAngle + delta * 180f * seconds, 360f);
            transform.localRotation = Quaternion.Euler(0, RotationAngle, 0);
            FitZoom();
        }
        public void AdjustPosition(float xDelta, float zDelta, float seconds)
        {
            Vector3 direction = transform.localRotation * new Vector3(xDelta, 0, zDelta).normalized;
            float damping = Mathf.Max(Mathf.Abs(xDelta), Mathf.Abs(zDelta));
            float distance = Mathf.Lerp(400, 100, Zoom) * damping * seconds;
            transform.localPosition = ClampPosition(transform.localPosition + direction * distance);
        }
        public Vector3 ClampPosition(Vector3 position)
        {
            if (Grid.Wrapping)
            {
                position.x = Mathf.Repeat(position.x, Grid.WrapWidth);
                Grid.CenterMap(position.x);
            }
            else position.x = Mathf.Clamp(position.x, 0, (Grid.Width - 0.5f) * HexMetrics.InnerDiameter);
            position.z = Mathf.Clamp(position.z, 0, (Grid.Height - 1) * 1.5f * HexMetrics.OuterRadius);
            return position;
        }
        public void ValidatePosition()
        {
            transform.localPosition = ClampPosition(transform.localPosition);
            FitZoom();
        }

        void LateUpdate()
        {
            if (Camera != null && !Locked && !Mathf.Approximately(framedAspect, Camera.aspect)) FitZoom();
        }
        void OnDestroy()
        {
            if (Grid != null) Grid.MapChanged -= ValidatePosition;
        }
        void Update()
        {
            if (Grid == null || Locked) return;
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null)
            {
                float x = (keyboard.dKey.isPressed ? 1 : 0) - (keyboard.aKey.isPressed ? 1 : 0);
                float z = (keyboard.wKey.isPressed ? 1 : 0) - (keyboard.sKey.isPressed ? 1 : 0);
                AdjustRotation((keyboard.eKey.isPressed ? 1 : 0) - (keyboard.qKey.isPressed ? 1 : 0), Time.deltaTime);
                AdjustPosition(x, z, Time.deltaTime);
            }
            Mouse mouse = Mouse.current;
            if (mouse != null && (EventSystem.current == null || !EventSystem.current.IsPointerOverGameObject()))
            {
                float scroll = mouse.scroll.ReadValue().y;
                if (scroll != 0f) AdjustZoom(scroll / 1200f);
            }
            Gamepad pad = Gamepad.current;
            if (pad == null) return;
            Vector2 move = pad.rightStick.ReadValue();
            if (pad.rightStickButton.isPressed) AdjustRotation(move.x, Time.deltaTime);
            else AdjustPosition(move.x, move.y, Time.deltaTime);
            if (pad.selectButton.wasPressedThisFrame) AdjustZoom(Zoom >= 1f ? -1f : 0.25f);
        }
    }
}
