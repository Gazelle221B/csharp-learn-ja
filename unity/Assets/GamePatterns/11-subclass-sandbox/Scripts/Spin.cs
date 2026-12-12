using UnityEngine;

namespace CSharpLearn.GamePatterns.SubclassSandbox
{
    // 回る芸。向きを変えるだけです。
    public sealed class Spin : Trick
    {
        public override string TrickName => "回る";
        protected override void Perform() => Turn();
    }
}
