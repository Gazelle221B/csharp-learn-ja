using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Prototypes.PaddleSquare
{
    public static class GameInput
    {
        public static float Horizontal
        {
            get
            {
                Keyboard keyboard = Keyboard.current;
                float keys = keyboard == null ? 0f :
                    (keyboard.rightArrowKey.isPressed || keyboard.dKey.isPressed ? 1f : 0f) -
                    (keyboard.leftArrowKey.isPressed || keyboard.aKey.isPressed ? 1f : 0f);
                Gamepad pad = Gamepad.current;
                float stick = pad == null ? 0f : pad.leftStick.x.ReadValue();
                float direction = pad == null ? 0f : pad.dpad.x.ReadValue();
                return Mathf.Clamp(keys + stick + direction, -1f, 1f);
            }
        }
    }
}
