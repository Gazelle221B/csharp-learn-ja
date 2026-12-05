using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using F = CSharpLearn.Flow.DirectionalFlow;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        [Test]
        public void Flow02_右向きの流れへUVを逆回転し速度を別に掛ける()
        {
            Vector2 actual = F.FlowMath.DirectionalUV(new Vector2(0.2f,0.4f), new Vector3(1,0,0.5f), 3f, 2f);
            Assert.That(actual.x, Is.EqualTo(-1.2f).Within(0.00001f));
            Assert.That(actual.y, Is.EqualTo(-2.4f).Within(0.00001f));
            Vector2 rotated = F.FlowMath.RotateDerivative(new Vector2(0,0.2f), Vector2.right);
            Assert.That(rotated.x, Is.EqualTo(0.2f).Within(0.00001f));
            Assert.That(rotated.y, Is.Zero.Within(0.00001f));
        }

        [Test]
        public void Flow02_四つの重みは具体的な割合になり合計一になる()
        {
            Vector4 w = F.FlowMath.Weights(new Vector2(0.125f,0.1375f), 10f, false);
            Assert.That(w.x, Is.EqualTo(0.375f).Within(0.00001f));
            Assert.That(w.y, Is.EqualTo(0.375f).Within(0.00001f));
            Assert.That(w.z, Is.EqualTo(0.125f).Within(0.00001f));
            Assert.That(w.w, Is.EqualTo(0.125f).Within(0.00001f));
            for (int i = -20; i <= 20; i++)
            {
                w = F.FlowMath.Weights(new Vector2(i * 0.017f,i * 0.031f), 10f, i % 2 == 0);
                Assert.That(w.x + w.y + w.z + w.w, Is.EqualTo(1f).Within(0.00001f));
            }
        }

        [Test]
        public void Flow02_半区画の重なりと四分の一区画ずれの採取点を確かめる()
        {
            Vector2 uv = new Vector2(0.125f,0.1375f);
            Assert.That(Vector2.Distance(F.FlowMath.CellCenter(uv, Vector2.zero, 10f, false), new Vector2(0.15f,0.15f)), Is.LessThan(0.00001f));
            Assert.That(Vector2.Distance(F.FlowMath.CellCenter(uv, Vector2.one, 10f, false), new Vector2(0.1f,0.1f)), Is.LessThan(0.00001f));
            Assert.That(Vector2.Distance(F.FlowMath.CellCenter(uv, Vector2.zero, 10f, true), new Vector2(0.125f,0.125f)), Is.LessThan(0.00001f));
            Vector4 w = F.FlowMath.Weights(uv, 10f, true);
            Assert.That(w.x, Is.EqualTo(0.75f).Within(0.00001f));
            Assert.That(w.z, Is.EqualTo(0.25f).Within(0.00001f));
        }

        [Test]
        public void Flow02_生成画像は方向速度とAG傾きB高さを別々に持つ()
        {
            var flow = F.FlowTextures.CreateFlow(32);
            var ripple = F.FlowTextures.CreateRipples(64);
            try
            {
                Color a = flow.GetPixel(0,0), b = flow.GetPixel(16,16);
                Assert.That(a.b, Is.InRange(0.2f,0.9f));
                Assert.That(Mathf.Abs(a.r-b.r)+Mathf.Abs(a.g-b.g), Is.GreaterThan(0.05f));
                Color r = ripple.GetPixel(8,8);
                Assert.That(r.b, Is.InRange(0.1f,0.9f));
                Assert.That(Mathf.Abs(r.g-0.5f), Is.GreaterThan(0.01f));
                Assert.That(ripple.mipmapCount, Is.GreaterThan(1));
                Assert.That(ripple.wrapMode, Is.EqualTo(TextureWrapMode.Repeat));
            }
            finally { Object.DestroyImmediate(flow); Object.DestroyImmediate(ripple); }
        }

        [UnityTest]
        public IEnumerator Flow02_実際の画素に四つの重みが入り時刻で水面が変わる()
        {
            var scene = CreateObject("Directional flow test").AddComponent<F.FlowScene>();
            scene.AutomaticTime = false;
            scene.Camera.enabled = false;
            Camera camera = CreateCamera(new Vector3(0,10,0), Vector3.zero, 5f);
            camera.aspect = (float)Width / Height;
            scene.Configure(0f, true, 10f, 1);
            yield return WaitForRendering();
            Color32[] pixels = Capture(camera);
            // 真上から見る中心近くのUVを、実際のカメラの光線から求めます。
            int px = Width/2 + 7, py = Height/2 + 3;
            Ray ray = camera.ViewportPointToRay(new Vector3((px+0.5f)/Width,(py+0.5f)/Height,0));
            float distance;
            Assert.That(new Plane(Vector3.up, Vector3.zero).Raycast(ray,out distance), Is.True);
            Vector3 point = ray.GetPoint(distance);
            Vector4 expected = F.FlowMath.Weights(new Vector2(point.x/10f+0.5f,point.z/10f+0.5f), 10f, false);
            Color sampled = pixels[py*Width+px];
            // Linear色空間のsRGB描画先だけ、表示色への変換を期待値にも適用します。
            Color color = new Color(expected.x,expected.y,expected.z);
            if (QualitySettings.activeColorSpace == ColorSpace.Linear && camera.targetTexture.sRGB) color = color.gamma;
            Assert.That(sampled.r, Is.EqualTo(color.r).Within(0.045f));
            Assert.That(sampled.g, Is.EqualTo(color.g).Within(0.045f));
            Assert.That(sampled.b, Is.EqualTo(color.b).Within(0.045f));
            scene.Configure(0f,true);
            yield return WaitForRendering();
            var before = Capture(camera);
            scene.Configure(1.25f,true);
            yield return WaitForRendering();
            var after = Capture(camera);
            int changed = 0;
            for (int i=0; i<before.Length; i++)
                if (Mathf.Abs(before[i].r-after[i].r)+Mathf.Abs(before[i].g-after[i].g)+Mathf.Abs(before[i].b-after[i].b)>8) changed++;
            Assert.That(changed, Is.GreaterThan(500));
        }

        [Test]
        public void Flow02_二重格子の切替と不透明な描画設定を確かめる()
        {
            var scene = CreateObject("Directional material test").AddComponent<F.FlowScene>();
            scene.Configure(2f, false, 3f);
            Assert.That(scene.Material.IsKeywordEnabled("_DUAL_GRID"), Is.False);
            Assert.That(scene.Material.GetFloat("_GridResolution"), Is.EqualTo(3f));
            Assert.That(scene.Material.renderQueue, Is.EqualTo(2000));
            scene.Configure(2f, true);
            Assert.That(scene.Material.IsKeywordEnabled("_DUAL_GRID"), Is.True);
            Assert.That(scene.Material.shader.isSupported, Is.True);
        }
    }
}
