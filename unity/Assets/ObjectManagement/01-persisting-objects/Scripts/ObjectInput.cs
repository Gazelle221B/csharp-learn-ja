using UnityEngine.InputSystem;

namespace CSharpLearn.ObjectManagement.Lesson01
{
    public static class ObjectInput
    {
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
