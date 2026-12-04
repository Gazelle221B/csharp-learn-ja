using UnityEngine.InputSystem;

namespace CSharpLearn.ObjectManagement.Lesson04
{
    public static class ObjectInput
    {
        public static int RequestedLevel
        {
            get
            {
                if (Keyboard.current?.digit1Key.wasPressedThisFrame == true
                    || Gamepad.current?.leftTrigger.wasPressedThisFrame == true) return 1;
                if (Keyboard.current?.digit2Key.wasPressedThisFrame == true
                    || Gamepad.current?.rightTrigger.wasPressedThisFrame == true) return 2;
                return 0;
            }
        }
    }
}
