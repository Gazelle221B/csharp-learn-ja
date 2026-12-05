using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Prototypes.BouncyBallShooter
{
    public static class GameInput
    {
        public static bool StartPressed =>
            (Keyboard.current?.spaceKey.wasPressedThisFrame ?? false) ||
            (Gamepad.current?.buttonSouth.wasPressedThisFrame ?? false);

        public static bool LockAim =>
            (Keyboard.current?.spaceKey.isPressed ?? false) ||
            (Mouse.current?.leftButton.isPressed ?? false) ||
            (Gamepad.current?.rightTrigger.isPressed ?? false);

        public static Vector2 Target(Camera camera, Vector2 current, float deltaTime)
        {
            Vector2 direction = Vector2.zero;
            if (Keyboard.current != null)
            {
                var keyboard = Keyboard.current;
                direction.x = (keyboard.dKey.isPressed || keyboard.rightArrowKey.isPressed ? 1 : 0)
                    - (keyboard.aKey.isPressed || keyboard.leftArrowKey.isPressed ? 1 : 0);
                direction.y = (keyboard.wKey.isPressed || keyboard.upArrowKey.isPressed ? 1 : 0)
                    - (keyboard.sKey.isPressed || keyboard.downArrowKey.isPressed ? 1 : 0);
            }
            if (Gamepad.current != null) direction += Gamepad.current.leftStick.ReadValue();
            if (direction.sqrMagnitude > 0.0001f)
                return current + Vector2.ClampMagnitude(direction, 1f) * (12f * deltaTime);
            if (Mouse.current != null && Mouse.current.delta.ReadValue().sqrMagnitude > 0f)
            {
                Ray ray = camera.ScreenPointToRay(Mouse.current.position.ReadValue());
                return ray.origin - ray.direction * (ray.origin.z / ray.direction.z);
            }
            return current;
        }
    }
}
