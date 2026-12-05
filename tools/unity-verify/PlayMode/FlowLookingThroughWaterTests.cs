using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using W = CSharpLearn.Flow.LookingThroughWater;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class FlowLookingThroughWaterTests
    {
        [Test]
        public void Flow04_奥行き九から水面五を引くと水中の長さ四になる()
        {
            Assert.That(W.WaterMath.DepthDifference(9f, 5f), Is.EqualTo(4f));
            Assert.That(W.WaterMath.DepthDifference(4f, 5f), Is.EqualTo(-1f));
        }

        [Test]
        public void Flow04_密度四分の一で長さ四なら背景は半分になる()
        {
            Assert.That(W.WaterMath.Visibility(0.25f, 4f), Is.EqualTo(0.5f).Within(0.000001f));
            Assert.That(W.WaterMath.Visibility(0.25f, 8f), Is.EqualTo(0.25f).Within(0.000001f));
            Color result = W.WaterMath.Fog(new Color(0.8f,0.6f,0.2f), new Color(0.1f,0.3f,0.5f), 0.25f, 4f);
            Assert.That(result.r, Is.EqualTo(0.45f).Within(0.000001f));
            Assert.That(result.b, Is.EqualTo(0.35f).Within(0.000001f));
        }

        [Test]
        public void Flow04_浅瀬でずれを半分にし手前の物体ではゼロにする()
        {
            Vector2 normal = new Vector2(0.4f, -0.2f);
            Vector2 offset = W.WaterMath.RefractionOffset(normal, 0.25f, 2f, 5f, 0.5f);
            Assert.That(offset.x, Is.EqualTo(0.01f).Within(0.000001f));
            Assert.That(offset.y, Is.EqualTo(-0.01f).Within(0.000001f));
            Assert.That(W.WaterMath.RefractionOffset(normal, 0.25f, 2f, 5f, -1f), Is.EqualTo(Vector2.zero));
        }

        [Test]
        public void Flow04_背景の画素中央にそろえる()
        {
            Vector2 uv = W.WaterMath.AlignTexel(new Vector2(0.501f, 0.499f), new Vector2Int(100, 50));
            Assert.That(uv.x, Is.EqualTo(0.505f).Within(0.000001f));
            Assert.That(uv.y, Is.EqualTo(0.49f).Within(0.000001f));
        }
    }

    public partial class 描画テスト
    {
        [UnityTest]
        public IEnumerator Flow04_通常の描画で水中の霧が赤い床の画素を青へ変える()
        {
            var scene = CreateObject("Water rendering").AddComponent<W.WaterScene>();
            scene.Build();
            scene.AutomaticTime = false;
            var camera = scene.Camera;
            var texture = new RenderTexture(640, 360, 24, RenderTextureFormat.ARGB32);
            texture.Create();
            resources.Add(texture);
            camera.targetTexture = texture;
            scene.Water.SetFloat("_DebugDepth", 1f);
            yield return WaitForRendering();
            Color32 depthPixel = Capture(camera)[180 * 640 + 320];
            Assert.That(depthPixel.r, Is.InRange(15, 220),
                "水面描画前に底の深度が必要です。RendererのCopy Depth ModeをAfter Opaquesにしてください。");
            scene.Water.SetFloat("_DebugDepth", 0f);
            scene.Water.SetColor("_BaseColor", new Color(0,0,0,0));
            scene.Water.SetColor("_WaterFogColor", new Color(0.01f,0.1f,0.8f,1));
            scene.Water.SetFloat("_RefractionStrength", 0f);
            scene.Water.SetFloat("_WaterFogDensity", 0f);
            yield return WaitForRendering();
            var clear = Capture(camera);
            scene.Water.SetFloat("_WaterFogDensity", 2f);
            yield return WaitForRendering();
            var fog = Capture(camera);
            int changed = 0;
            for (int i = 0; i < fog.Length; i++)
                if (fog[i].b > clear[i].b + 15 && fog[i].r < clear[i].r - 5) changed++;
            Assert.That(changed, Is.GreaterThan(1500), "水面の奥の画素が深さに応じて青へ変わる必要があります。");
            Assert.That(scene.Surface.shadowCastingMode, Is.EqualTo(UnityEngine.Rendering.ShadowCastingMode.Off));
        }
    }
}
