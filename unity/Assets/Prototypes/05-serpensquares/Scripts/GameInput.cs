using UnityEngine.InputSystem;

namespace CSharpLearn.Prototypes.Serpensquares
{
    public sealed class GameInput
    {
        public int PlayerCount()
        {
            var k = Keyboard.current;
            if (k != null)
            {
                if (k.digit1Key.wasPressedThisFrame) return 1;
                if (k.digit2Key.wasPressedThisFrame) return 2;
                if (k.digit3Key.wasPressedThisFrame) return 3;
                if (k.digit4Key.wasPressedThisFrame) return 4;
            }
            var g = Gamepad.current;
            if (g == null) return 0;
            if (g.buttonSouth.wasPressedThisFrame) return 1;
            if (g.buttonEast.wasPressedThisFrame) return 2;
            if (g.buttonWest.wasPressedThisFrame) return 3;
            if (g.buttonNorth.wasPressedThisFrame) return 4;
            return 0;
        }
        public bool Place => (Keyboard.current?.spaceKey.wasPressedThisFrame ?? false)
            || (Gamepad.current?.buttonSouth.wasPressedThisFrame ?? false);
        public bool Clockwise => (Keyboard.current?.rightArrowKey.wasPressedThisFrame ?? false)
            || (Gamepad.current?.dpad.right.wasPressedThisFrame ?? false)
            || (Gamepad.current?.rightShoulder.wasPressedThisFrame ?? false);
        public bool Counterclockwise => (Keyboard.current?.leftArrowKey.wasPressedThisFrame ?? false)
            || (Gamepad.current?.dpad.left.wasPressedThisFrame ?? false)
            || (Gamepad.current?.leftShoulder.wasPressedThisFrame ?? false);
    }
}
