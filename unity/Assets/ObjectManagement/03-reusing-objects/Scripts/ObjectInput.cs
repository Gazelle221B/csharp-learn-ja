using UnityEngine.InputSystem;

namespace CSharpLearn.ObjectManagement.Lesson03
{
    public static class ObjectInput
    {
        public static bool DestroyPressed => Keyboard.current?.xKey.wasPressedThisFrame == true
            || Gamepad.current?.buttonEast.wasPressedThisFrame == true;
    }
}
