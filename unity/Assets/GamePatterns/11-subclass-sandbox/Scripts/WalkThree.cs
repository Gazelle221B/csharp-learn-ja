using UnityEngine;

namespace CSharpLearn.GamePatterns.SubclassSandbox
{
    // 3 歩進む芸。基底クラスの道具 Step だけを使います。
    public sealed class WalkThree : Trick
    {
        public override string TrickName => "3 歩進む";
        protected override void Perform() => Step(3);
    }
}
