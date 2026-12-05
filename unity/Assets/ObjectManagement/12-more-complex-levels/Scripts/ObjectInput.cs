using UnityEngine.InputSystem;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public static class ObjectInput
    {
        public static bool DestroyPressed => Keyboard.current?.xKey.wasPressedThisFrame == true
            || Gamepad.current?.buttonEast.wasPressedThisFrame == true;
        public static int RequestedLevel
        {
            get
            {
                if (Keyboard.current?.digit1Key.wasPressedThisFrame == true
                    || Gamepad.current?.leftTrigger.wasPressedThisFrame == true) return 1;
                if (Keyboard.current?.digit2Key.wasPressedThisFrame == true
                    || Gamepad.current?.rightTrigger.wasPressedThisFrame == true) return 2;
                if (Keyboard.current?.digit3Key.wasPressedThisFrame == true
                    || Gamepad.current?.leftShoulder.wasPressedThisFrame == true) return 3;
                if (Keyboard.current?.digit4Key.wasPressedThisFrame == true
                    || Gamepad.current?.startButton.wasPressedThisFrame == true) return 4;
                return 0;
            }
        }

        public static bool CreatePressed => Keyboard.current?.cKey.wasPressedThisFrame == true
            || Gamepad.current?.buttonSouth.wasPressedThisFrame == true;

        public static bool ResetPressed => Keyboard.current?.nKey.wasPressedThisFrame == true
            || Gamepad.current?.rightShoulder.wasPressedThisFrame == true;

        public static bool SavePressed => Keyboard.current?.sKey.wasPressedThisFrame == true
            || Gamepad.current?.buttonNorth.wasPressedThisFrame == true;

        public static bool LoadPressed => Keyboard.current?.lKey.wasPressedThisFrame == true
            || Gamepad.current?.buttonWest.wasPressedThisFrame == true;
    }
}
