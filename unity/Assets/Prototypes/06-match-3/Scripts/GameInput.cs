using Unity.Mathematics;
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Prototypes.Match3
{
    public static class GameInput
    {
        public static bool Restart => Keyboard.current?.spaceKey.wasPressedThisFrame == true
            || Gamepad.current?.buttonSouth.wasPressedThisFrame == true;
        public static bool SwapHeld => Keyboard.current?.leftShiftKey.isPressed == true
            || Keyboard.current?.rightShiftKey.isPressed == true
            || Gamepad.current?.buttonSouth.isPressed == true;
        public static bool PointerPressed => Mouse.current?.leftButton.wasPressedThisFrame == true;
        public static bool PointerHeld => Mouse.current?.leftButton.isPressed == true;
        public static Vector2 Pointer => Mouse.current == null ? Vector2.zero : Mouse.current.position.ReadValue();

        public static int2 Direction
        {
            get
            {
                var keyboard = Keyboard.current;
                var pad = Gamepad.current;
                if (keyboard?.rightArrowKey.wasPressedThisFrame == true || pad?.dpad.right.wasPressedThisFrame == true
                    || pad?.leftStick.right.wasPressedThisFrame == true) return new int2(1, 0);
                if (keyboard?.leftArrowKey.wasPressedThisFrame == true || pad?.dpad.left.wasPressedThisFrame == true
                    || pad?.leftStick.left.wasPressedThisFrame == true) return new int2(-1, 0);
                if (keyboard?.upArrowKey.wasPressedThisFrame == true || pad?.dpad.up.wasPressedThisFrame == true
                    || pad?.leftStick.up.wasPressedThisFrame == true) return new int2(0, 1);
                if (keyboard?.downArrowKey.wasPressedThisFrame == true || pad?.dpad.down.wasPressedThisFrame == true
                    || pad?.leftStick.down.wasPressedThisFrame == true) return new int2(0, -1);
                return int2.zero;
            }
        }

        public static MoveDirection ToDirection(int2 value)
        {
            if (value.x > 0) return MoveDirection.Right;
            if (value.x < 0) return MoveDirection.Left;
            if (value.y > 0) return MoveDirection.Up;
            return value.y < 0 ? MoveDirection.Down : MoveDirection.None;
        }
    }
}
