using UnityEngine;

namespace CSharpLearn.GamePatterns.SubclassSandbox
{
    // 赤い光の芸。照明を赤にします。
    public sealed class Spotlight : Trick
    {
        public override string TrickName => "赤い光";
        protected override void Perform() => Light(new Color(0.95f, 0.25f, 0.2f));
    }
}
