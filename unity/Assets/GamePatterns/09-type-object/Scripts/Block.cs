using UnityEngine;

namespace CSharpLearn.GamePatterns.TypeObject
{
    // 1 つ 1 つのブロックです。種類(Kind)を指すだけで、自分で持つのは、あと何回で壊れるか(Hits)だけです。
    public sealed class Block : MonoBehaviour
    {
        public BlockKind Kind { get; private set; }
        public int Hits { get; private set; }

        public void Setup(BlockKind kind)
        {
            Kind = kind;
            Hits = kind.hardness;
            Resize();
        }

        // 当てたら Hits を 1 減らします。壊れたら true を返し、見えなくします。
        public bool Hit()
        {
            Hits--;
            Resize();
            if (Hits > 0) return false;
            gameObject.SetActive(false);
            return true;
        }

        // 残りの回数が多いほど、ブロックを高く描きます。
        void Resize() => transform.localScale = new Vector3(0.9f, 0.3f * Mathf.Max(Hits, 1), 0.5f);
    }
}
