using UnityEngine;

namespace CSharpLearn.GamePatterns.Component
{
    // 自分で歩く向きを決める部品(ヒツジ)。前のフレームで柵にぶつかっていたら、向きを変えます。
    [RequireComponent(typeof(Walker))]
    public sealed class Pacer : MonoBehaviour
    {
        Walker walker;

        void Awake() => walker = GetComponent<Walker>();

        void Start() => walker.Step = 1;

        void Update()
        {
            if (walker.Blocked) walker.Step = -walker.Step;
        }
    }
}
