using UnityEngine.InputSystem;

namespace CSharpLearn.ObjectManagement.Lesson05
{
    public static class ObjectInput
    {
        public static int RequestedLevel
        {
            get
            {
                int level = Lesson04.ObjectInput.RequestedLevel;
                if (level > 0) return level;
                if (Keyboard.current?.digit3Key.wasPressedThisFrame == true
                    || Gamepad.current?.leftShoulder.wasPressedThisFrame == true) return 3;
                return 0;
            }
        }
    }
}
