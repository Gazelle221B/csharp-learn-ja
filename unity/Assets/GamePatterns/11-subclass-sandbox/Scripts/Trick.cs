using UnityEngine;

namespace CSharpLearn.GamePatterns.SubclassSandbox
{
    // 芸の基底クラスです。芸のクラスが使ってよい道具(Step・Turn・Light)を protected で用意し、
    // 芸の中身は Perform に書いてもらいます。拍手は、Run が芸の後に 1 回だけ足します。
    public abstract class Trick : MonoBehaviour
    {
        PuppetStage stage;

        public abstract string TrickName { get; }

        public void Run(PuppetStage stage)
        {
            this.stage = stage;
            Perform();
            stage.Show();
            stage.Applause++;
        }

        protected abstract void Perform();

        // ---- 道具 ----
        // 向いている方へ count マス進む。舞台の端では止まる。
        protected void Step(int count)
        {
            for (int i = 0; i < count; i++)
            {
                int next = stage.Position + stage.Facing;
                if (next < 0 || next > PuppetStage.Size - 1) return;
                stage.Position = next;
            }
        }

        protected void Turn() => stage.Facing = -stage.Facing;

        protected void Light(Color color) => stage.SetLight(color);
    }
}
