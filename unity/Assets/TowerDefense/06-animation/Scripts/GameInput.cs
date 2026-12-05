using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.TowerDefense.Animation
{
    public sealed class GameInput : System.IDisposable
    {
        readonly InputAction move = new InputAction("Select", InputActionType.Value);
        readonly InputAction primary = new InputAction("Wall", InputActionType.Button);
        readonly InputAction alternative = new InputAction("Destination", InputActionType.Button);
        readonly InputAction paths = new InputAction("Paths", InputActionType.Button);
        readonly InputAction grid = new InputAction("Grid", InputActionType.Button);
        readonly InputAction laser = new InputAction("Laser tower", InputActionType.Button);
        readonly InputAction mortar = new InputAction("Mortar tower", InputActionType.Button);
        readonly InputAction pause = new InputAction("Pause", InputActionType.Button);
        readonly InputAction restart = new InputAction("Restart", InputActionType.Button);
        readonly InputAction modifier = new InputAction("Destination modifier", InputActionType.Button);

        public GameInput()
        {
            move.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/upArrow").With("Down", "<Keyboard>/downArrow")
                .With("Left", "<Keyboard>/leftArrow").With("Right", "<Keyboard>/rightArrow");
            move.AddBinding("<Gamepad>/dpad");
            move.AddBinding("<Gamepad>/leftStick");
            primary.AddBinding("<Mouse>/leftButton");
            primary.AddBinding("<Keyboard>/f");
            primary.AddBinding("<Gamepad>/buttonSouth");
            alternative.AddBinding("<Mouse>/rightButton");
            alternative.AddBinding("<Keyboard>/enter");
            alternative.AddBinding("<Gamepad>/buttonEast");
            paths.AddBinding("<Keyboard>/v");
            paths.AddBinding("<Gamepad>/buttonNorth");
            grid.AddBinding("<Keyboard>/g");
            grid.AddBinding("<Gamepad>/buttonWest");
            modifier.AddBinding("<Keyboard>/leftShift");
            modifier.AddBinding("<Gamepad>/leftShoulder");
            laser.AddBinding("<Keyboard>/digit1");
            laser.AddBinding("<Gamepad>/leftTrigger");
            mortar.AddBinding("<Keyboard>/digit2");
            mortar.AddBinding("<Gamepad>/rightTrigger");
            pause.AddBinding("<Keyboard>/space");
            pause.AddBinding("<Gamepad>/start");
            restart.AddBinding("<Keyboard>/b");
            restart.AddBinding("<Gamepad>/select");
            pause.Enable();
            restart.Enable();
            laser.Enable();
            mortar.Enable();
            move.Enable();
            primary.Enable();
            alternative.Enable();
            paths.Enable();
            grid.Enable();
            modifier.Enable();
        }

        public bool SelectLaser => laser.WasPressedThisFrame();
        public bool Pause => pause.WasPressedThisFrame();
        public bool Restart => restart.WasPressedThisFrame();
        public bool SelectMortar => mortar.WasPressedThisFrame();
        public Vector2 Move => move.ReadValue<Vector2>();
        public bool Primary => primary.WasPressedThisFrame();
        public bool Alternative => alternative.WasPressedThisFrame();
        public bool TogglePaths => paths.WasPressedThisFrame();
        public bool ToggleGrid => grid.WasPressedThisFrame();
        public bool Modifier => modifier.IsPressed();
        public bool MousePressed => Mouse.current != null && (Mouse.current.leftButton.wasPressedThisFrame || Mouse.current.rightButton.wasPressedThisFrame);
        public Vector2 Pointer => Mouse.current == null ? Vector2.zero : Mouse.current.position.ReadValue();

        public void Dispose()
        {
            laser.Dispose();
            pause.Dispose();
            restart.Dispose();
            mortar.Dispose();
            move.Dispose();
            primary.Dispose();
            alternative.Dispose();
            paths.Dispose();
            grid.Dispose();
            modifier.Dispose();
        }
    }
}
