using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using F = CSharpLearn.Flow.TextureDistortion;

namespace UnityVerify
{
    public sealed class FlowTextureDistortionTests
    {
        [Test]
        public void Flow01_具体的なUVと時刻から二つの位相を求める()
        {
            var uv = new Vector2(0.6f, 0.4f);
            var flow = new Vector2(0.2f, -0.1f);
            Vector3 a = F.FlowMath.FlowUVW(uv, flow, Vector2.zero, 0f, 1f, 0.25f, false);
            Vector3 b = F.FlowMath.FlowUVW(uv, flow, Vector2.zero, 0f, 1f, 0.25f, true);
            Assert.That(a.x, Is.EqualTo(0.55f).Within(0.00001f));
            Assert.That(a.y, Is.EqualTo(0.425f).Within(0.00001f));
            Assert.That(b.x, Is.EqualTo(0.95f).Within(0.00001f));
            Assert.That(b.y, Is.EqualTo(0.975f).Within(0.00001f));
            Assert.That(a.z, Is.EqualTo(0.5f).Within(0.00001f));
            Assert.That(b.z, Is.EqualTo(0.5f).Within(0.00001f));
        }

        [Test]
        public void Flow01_負の時間を含め重みの和は一になる()
        {
            foreach (float time in new[] { -1.9f, -0.5f, 0f, 0.125f, 0.4999f, 0.5f, 0.9999f, 7.3f })
            {
                Vector3 a = F.FlowMath.FlowUVW(Vector2.zero, Vector2.zero, Vector2.zero, 0f, 1f, time, false);
                Vector3 b = F.FlowMath.FlowUVW(Vector2.zero, Vector2.zero, Vector2.zero, 0f, 1f, time, true);
                Assert.That(a.z + b.z, Is.EqualTo(1f).Within(0.00001f));
            }
        }

        [Test]
        public void Flow01_繰り返し数と飛び先と開始位置を順に適用する()
        {
            Vector3 a = F.FlowMath.FlowUVW(new Vector2(0.6f, 0.4f), new Vector2(0.2f, -0.1f),
                new Vector2(0.24f, 5f / 24f), -0.5f, 2f, 1.25f, false);
            Assert.That(a.x, Is.EqualTo(1.54f).Within(0.00001f));
            Assert.That(a.y, Is.EqualTo(0.9583333f).Within(0.00001f));
            Assert.That(a.z, Is.EqualTo(0.5f));
        }

        [Test]
        public void Flow01_画像のAGから傾きを戻し垂直な法線を作る()
        {
            Vector3 data = F.FlowMath.UnpackDerivativeHeight(new Color(0f, 0.4f, 0.7f, 0.65f));
            Assert.That(data.x, Is.EqualTo(0.3f).Within(0.00001f));
            Assert.That(data.y, Is.EqualTo(-0.2f).Within(0.00001f));
            Assert.That(data.z, Is.EqualTo(0.7f).Within(0.00001f));
            var normal = F.FlowMath.SurfaceNormal(new Vector2(data.x, data.y));
            Assert.That(normal.z, Is.EqualTo(0.9407209f).Within(0.00001f));
            Assert.That(Vector3.Dot(normal, new Vector3(1f, 0f, data.x)), Is.EqualTo(0f).Within(0.00001f));
        }

        [Test]
        public void Flow01_生成画像は数値用で圧縮せず速度を青へ保存する()
        {
            Texture2D map = F.FlowTextures.Create(0, 16);
            try
            {
                Color data = map.GetPixel(3, 5);
                var vector = new Vector2(data.r * 2f - 1f, data.g * 2f - 1f);
                Assert.That(data.b, Is.EqualTo(vector.magnitude).Within(0.01f));
                Assert.That(map.isDataSRGB, Is.False);
                Assert.That(map.format, Is.EqualTo(TextureFormat.RGBA32));
                Assert.That(map.wrapMode, Is.EqualTo(TextureWrapMode.Repeat));
            }
            finally { Object.DestroyImmediate(map); }
        }

        [UnityTest]
        public IEnumerator Flow01_実描画の中央は指定した赤色になり水材質が使われる()
        {
            var owner = new GameObject("Flow01 render test");
            var texture = new RenderTexture(64, 64, 24);
            var image = new Texture2D(64, 64, TextureFormat.RGB24, false);
            var red = new Texture2D(1, 1, TextureFormat.RGBA32, false, true);
            try
            {
                red.SetPixel(0, 0, new Color(0.8f, 0.05f, 0.02f)); red.Apply();
                var scene = owner.AddComponent<F.FlowScene>();
                scene.AutomaticTime = false;
                scene.SetPresentation(1);
                scene.Water.SetTexture("_MainTex", red);
                Assert.That(scene.Water.shader.isSupported, Is.True);
                Assert.That(scene.GetComponentInChildren<Renderer>().sharedMaterial, Is.SameAs(scene.Water));
                scene.Camera.targetTexture = texture;
                for (int frame = 0; frame < 5; frame++) yield return null;
                var previous = RenderTexture.active;
                try
                {
                    RenderTexture.active = texture;
                    image.ReadPixels(new Rect(0, 0, 64, 64), 0, 0); image.Apply();
                }
                finally { RenderTexture.active = previous; }
                Color pixel = image.GetPixel(32, 32);
                Assert.That(pixel.r, Is.InRange(0.7f, 1f));
                Assert.That(pixel.g, Is.InRange(0.02f, 0.32f));
                Assert.That(pixel.b, Is.LessThan(0.22f));
            }
            finally
            {
                Object.DestroyImmediate(owner); Object.DestroyImmediate(texture);
                Object.DestroyImmediate(image); Object.DestroyImmediate(red);
            }
        }
    }
}
