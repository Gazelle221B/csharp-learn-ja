using UnityEngine;

namespace CSharpLearn.GamePatterns.UpdateMethod
{
    // 打ち上げ花火のロケットです。Unity は、付いているコンポーネントの Update を毎フレーム呼びます。
    // ロケットは自分の Update で上がり、決まった高さで火花を出して、自分を消します。
    public sealed class Rocket : MonoBehaviour
    {
        [SerializeField] float speed = 4f;        // 1 秒に上がる距離
        [SerializeField] float burstHeight = 3f;  // この高さで火花に分かれる
        [SerializeField] int sparks = 6;

        public FireworksShow Show { get; set; }
        public float Speed { get => speed; set => speed = value; }
        public float BurstHeight { get => burstHeight; set => burstHeight = value; }
        public int Sparks => sparks;

        void Update()
        {
            transform.localPosition += Vector3.up * (speed * Time.deltaTime);
            if (transform.localPosition.y < burstHeight) return;
            for (int i = 0; i < sparks; i++)
            {
                float angle = i * Mathf.PI * 2f / sparks;
                Show.AddSpark(transform.localPosition, new Vector3(Mathf.Cos(angle), Mathf.Sin(angle), 0f));
            }
            // Destroy で消しても、消えるのはこのフレームの Update がひととおり終わった後です。
            Destroy(gameObject);
        }
    }
}
