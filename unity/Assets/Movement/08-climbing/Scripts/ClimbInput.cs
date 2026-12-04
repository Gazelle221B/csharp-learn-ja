using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    public static class ClimbInput
    {
        public static InputAction CreateClimb()
        {
            var action = new InputAction("Climb", InputActionType.Button);
            action.AddBinding("<Keyboard>/leftShift");
            action.AddBinding("<Gamepad>/buttonWest");
            return action;
        }
    }
}
