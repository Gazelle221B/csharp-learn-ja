using UnityEngine;

namespace CSharpLearn.GamePatterns.Component
{
    // 柵にぶつかるたびに鳴く部品。鳴いたことが見えるように、少しの間だけ縦に縮みます。
    // 歩き方は知りません。持ち主の Walker の Blocked を読むだけです。
    [RequireComponent(typeof(Walker))]
    public sealed class Bleat : MonoBehaviour
    {
        const float SquashTime = 0.3f;

        Walker walker;
        Vector3 size;
        float squash;

        public int Count { get; private set; }

        void Awake()
        {
            walker = GetComponent<Walker>();
            size = transform.localScale;
        }

        void Update()
        {
            if (walker.Blocked)
            {
                Count++;
                squash = SquashTime;
            }
            squash = Mathf.Max(0f, squash - Time.deltaTime);
            transform.localScale = new Vector3(size.x * (1f + squash), size.y * (1f - squash), size.z);
        }
    }
}
