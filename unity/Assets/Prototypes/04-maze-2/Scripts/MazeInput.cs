using System;
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.Prototypes.Maze2
{
    public sealed class MazeInput : IDisposable
    {
        readonly InputAction move = new InputAction("Move", InputActionType.Value);
        readonly InputAction look = new InputAction("Look", InputActionType.Value);
        readonly InputAction mouse = new InputAction("Mouse", InputActionType.Value, "<Mouse>/delta");
        readonly InputAction start = new InputAction("Start", InputActionType.Button);
        public MazeInput()
        {
            move.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/w").With("Down", "<Keyboard>/s")
                .With("Left", "<Keyboard>/a").With("Right", "<Keyboard>/d");
            move.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/upArrow").With("Down", "<Keyboard>/downArrow")
                .With("Left", "<Keyboard>/leftArrow").With("Right", "<Keyboard>/rightArrow");
            move.AddBinding("<Gamepad>/leftStick");
            look.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/i").With("Down", "<Keyboard>/k")
                .With("Left", "<Keyboard>/j").With("Right", "<Keyboard>/l");
            look.AddBinding("<Gamepad>/rightStick");
            start.AddBinding("<Keyboard>/space");
            start.AddBinding("<Gamepad>/buttonSouth");
            move.Enable(); look.Enable(); mouse.Enable(); start.Enable();
        }
        public Vector2 Move => Vector2.ClampMagnitude(move.ReadValue<Vector2>(), 1f);
        public Vector2 Look => look.ReadValue<Vector2>();
        public Vector2 MouseDelta => mouse.ReadValue<Vector2>();
        public bool StartPressed => start.WasPressedThisFrame();
        public void Dispose() { move.Dispose(); look.Dispose(); mouse.Dispose(); start.Dispose(); }
    }
}
