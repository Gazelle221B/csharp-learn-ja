using UnityEngine.InputSystem;

namespace CSharpLearn.Prototypes.Runner2
{
    public sealed class RunnerInput : System.IDisposable
    {
        readonly InputAction jump = new InputAction("Jump", InputActionType.Button);
        public RunnerInput()
        {
            jump.AddBinding("<Keyboard>/space");
            jump.AddBinding("<Gamepad>/buttonSouth");
            jump.Enable();
        }
        public bool Pressed => jump.WasPressedThisFrame();
        public bool Released => jump.WasReleasedThisFrame();
        public void Dispose() => jump.Dispose();
    }
}
