using UnityEngine;

namespace CSharpLearn.GamePatterns.SubclassSandbox
{
    // 舞台です。人形の位置(0〜6 のマス)・向き・照明の色・拍手を持ちます。
    // 芸のクラスは、この舞台を直接さわらず、基底クラス Trick の道具を通してさわります。
    public sealed class PuppetStage : MonoBehaviour
    {
        public const int Size = 7;

        public Transform Puppet { get; set; }
        public Renderer Lamp { get; set; }
        public int Position { get; set; } = 1;
        public int Facing { get; set; } = 1; // 1 は右向き、-1 は左向き
        public int Applause { get; set; }
        public Color LightColor { get; private set; } = Color.white;

        public void SetLight(Color color)
        {
            LightColor = color;
            Lamp.sharedMaterial.SetColor("_BaseColor", color);
        }

        // 位置と向きを、人形の Transform に写します(向きは、人形の顔の向きで見せます)。
        public void Show()
        {
            Puppet.localPosition = new Vector3(Position, 0f, 0f);
            Puppet.localRotation = Quaternion.Euler(0f, Facing > 0 ? 0f : 180f, 0f);
        }
    }
}
