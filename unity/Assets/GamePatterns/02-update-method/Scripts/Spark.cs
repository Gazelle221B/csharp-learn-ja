using UnityEngine;

namespace CSharpLearn.GamePatterns.UpdateMethod
{
    // 火花です。向きと残りの時間を自分で覚えていて、Update で少しずつ広がり、時間が尽きたら消えます。
    public sealed class Spark : MonoBehaviour
    {
        public Vector3 Direction { get; set; }
        public float Speed { get; set; } = 2.5f;
        public float Life { get; set; } = 0.6f; // 残りの秒数

        void Update()
        {
            transform.localPosition += Direction * (Speed * Time.deltaTime);
            Life -= Time.deltaTime;
            if (Life <= 0f) Destroy(gameObject);
        }
    }
}
