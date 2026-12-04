using UnityEngine.InputSystem;

namespace CSharpLearn.ObjectManagement.Lesson06
{
    public static class ObjectInput
    {
        public static int RequestedLevel
        {
            get
            {
                int level = Lesson05.ObjectInput.RequestedLevel;
                if (level > 0) return level;
                if (Keyboard.current?.digit4Key.wasPressedThisFrame == true
                    || Gamepad.current?.startButton.wasPressedThisFrame == true) return 4;
                return 0;
            }
        }
    }
}
