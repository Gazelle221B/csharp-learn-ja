using UnityEngine.InputSystem;

namespace CSharpLearn.Movement
{
    public static class SwimInput
    {
        public static InputAction CreateSwim()
        {
            var action = new InputAction("Swim", InputActionType.Value);
            action.AddCompositeBinding("1DAxis")
                .With("Positive", "<Keyboard>/space")
                .With("Negative", "<Keyboard>/x");
            action.AddCompositeBinding("1DAxis")
                .With("Positive", "<Gamepad>/buttonSouth")
                .With("Negative", "<Gamepad>/buttonEast");
            return action;
        }
    }
}
