using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.GamePatterns.Component
{
    // キーで歩く向きを決める部品(犬)。A で左、D で右、離すと止まります。
    // [RequireComponent] を付けたので、この部品を付けると、Walker がなければ一緒に付きます。
    [RequireComponent(typeof(Walker))]
    public sealed class KeyWalker : MonoBehaviour
    {
        Walker walker;

        void Awake() => walker = GetComponent<Walker>();

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null) return;
            int step = 0;
            if (keyboard[Key.A].isPressed) step -= 1;
            if (keyboard[Key.D].isPressed) step += 1;
            walker.Step = step;
        }
    }
}
