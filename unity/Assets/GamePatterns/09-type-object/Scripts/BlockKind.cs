using UnityEngine;

namespace CSharpLearn.GamePatterns.TypeObject
{
    // ブロックの種類のオブジェクトです。ScriptableObject なので、プロジェクトの中に .asset のファイルとして作り、
    // Inspector で値を変えられます。同じ種類のブロックは、みんなこの 1 つを指します。
    [CreateAssetMenu(fileName = "BlockKind", menuName = "CSharpLearn/Game Patterns/Block Kind")]
    public sealed class BlockKind : ScriptableObject
    {
        public string displayName = "ふつう";
        public Color color = Color.gray;
        [Min(1)] public int hardness = 1;
        public int points = 10;
    }
}
