using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Prototypes.Minecomb
{
    public sealed class GameInput
    {
        public bool Reveal => (Mouse.current?.leftButton.wasPressedThisFrame ?? false)
            || (Keyboard.current?.enterKey.wasPressedThisFrame ?? false)
            || (Gamepad.current?.buttonSouth.wasPressedThisFrame ?? false);
        public bool Mark => (Mouse.current?.rightButton.wasPressedThisFrame ?? false)
            || (Keyboard.current?.spaceKey.wasPressedThisFrame ?? false)
            || (Gamepad.current?.buttonWest.wasPressedThisFrame ?? false);
        public bool PointerMoved => Mouse.current != null && Mouse.current.delta.ReadValue().sqrMagnitude > 0f;
        public Vector2 Pointer => Mouse.current?.position.ReadValue() ?? Vector2.zero;

        public Vector2Int SelectionStep()
        {
            var keyboard = Keyboard.current;
            var pad = Gamepad.current;
            int x = 0, y = 0;
            if ((keyboard?.leftArrowKey.wasPressedThisFrame ?? false) || (pad?.dpad.left.wasPressedThisFrame ?? false)) x--;
            if ((keyboard?.rightArrowKey.wasPressedThisFrame ?? false) || (pad?.dpad.right.wasPressedThisFrame ?? false)) x++;
            if ((keyboard?.downArrowKey.wasPressedThisFrame ?? false) || (pad?.dpad.down.wasPressedThisFrame ?? false)) y--;
            if ((keyboard?.upArrowKey.wasPressedThisFrame ?? false) || (pad?.dpad.up.wasPressedThisFrame ?? false)) y++;
            return new Vector2Int(x, y);
        }
    }
}
