using System;
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.GamePatterns.GameLoop
{
    // 線路の上を進むロボットです。ループは Unity が持っていて、決まった時に次の 2 つを呼びます。
    // FixedUpdate: 決まった刻み(Time.fixedDeltaTime 秒)ごと。1 フレームに 0 回のことも、何回かのこともある。
    // Update: 毎フレーム 1 回、画面を描く前。ここで入力を見て、見た目の位置を置く。
    public sealed class RailRobot : MonoBehaviour
    {
        [SerializeField] float speed = 2f; // 1 秒に進む距離
        [SerializeField] bool running = true;

        public float Speed { get => speed; set => speed = value; }
        public bool Running { get => running; set => running = value; }
        public float Position { get; private set; }
        public int Frames { get; private set; }
        public int FixedSteps { get; private set; }

        // 進めた後と、描く前に知らせます(場面の印を置くのに使います)。
        public event Action<float> Stepped;
        public event Action<float> Drawn;

        void FixedUpdate()
        {
            FixedSteps++;
            if (running) Position += speed * Time.fixedDeltaTime;
            Stepped?.Invoke(Position);
        }

        void Update()
        {
            Frames++;
            // 入力を見る。Keyboard.current は、今つながっているキーボード(なければ null)です。
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard.spaceKey.wasPressedThisFrame) running = !running;
            // 描く。位置そのものは FixedUpdate が進めたので、ここでは見た目を置くだけです。
            transform.localPosition = new Vector3(Position, 0f, 0f);
            Drawn?.Invoke(Position);
        }
    }
}
