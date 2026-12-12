using UnityEngine;

namespace CSharpLearn.GamePatterns.Bytecode
{
    // すごろくのマスの効果を、文字の命令で書いておく ScriptableObject です。
    // .asset として作れば、Inspector の文字の欄で命令を書き換えられます。コードを作り直す必要はありません。
    [CreateAssetMenu(fileName = "SquareProgram", menuName = "CSharpLearn/Game Patterns/Square Program")]
    public sealed class SquareProgram : ScriptableObject
    {
        public string label = "コイン+3";
        [TextArea(3, 8)] public string source = "コイン\n積む 3\n足す\nコインにする";
    }
}
