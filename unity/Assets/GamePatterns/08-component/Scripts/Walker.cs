using UnityEngine;

namespace CSharpLearn.GamePatterns.Component
{
    // 歩く部品です。みんなで使う値(歩く向き Step と、柵にぶつかった Blocked)を持ち、向きの通りに歩きます。
    // 柵の判定は、ここ 1 か所だけです。位置は、ゲームオブジェクトの Transform が持っています。
    // 向きを決める部品(KeyWalker・Pacer)が先に Step を書けるよう、この部品の Update を後に回します。
    [DefaultExecutionOrder(100)]
    public sealed class Walker : MonoBehaviour
    {
        public const float Left = 1f;
        public const float Right = 6f;

        [SerializeField] float speed = 2f;

        public int Step { get; set; }
        public bool Blocked { get; private set; }

        void Update()
        {
            Vector3 position = transform.localPosition;
            float next = position.x + Step * speed * Time.deltaTime;
            Blocked = Step != 0 && (next < Left || next > Right);
            position.x = Mathf.Clamp(next, Left, Right);
            transform.localPosition = position;
        }
    }
}
