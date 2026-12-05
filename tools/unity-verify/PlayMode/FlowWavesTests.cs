using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using W = CSharpLearn.Flow.Waves;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        [Test]
        public void Flow03_波長十と険しさ半分で図の円の半径になる()
        {
            Vector3 t = Vector3.right, b = Vector3.forward;
            Vector3 offset = W.WaveMath.Offset(new Vector4(1, 0, 0.5f, 10),
                Vector3.zero, 0f, ref t, ref b);
            Assert.That(offset.x, Is.EqualTo(0.7957747f).Within(0.00001f));
            Assert.That(offset.y, Is.EqualTo(0f).Within(0.00001f));
            Assert.That(t, Is.EqualTo(new Vector3(1f, 0.5f, 0f)));
            Vector3 quarter = W.WaveMath.Evaluate(new Vector3(2.5f, 0f, 0f), 0f,
                new[] { new Vector4(1, 0, 0.5f, 10) }, out Vector3 normal);
            Assert.That(quarter.y, Is.EqualTo(0.7957747f).Within(0.00001f));
            Assert.That(Vector3.Distance(normal, Vector3.up), Is.LessThan(0.00001f));
        }

        [Test]
        public void Flow03_波長が四倍になると山の速さは二倍になる()
        {
            Assert.That(W.WaveMath.Speed(10f), Is.EqualTo(3.949327f).Within(0.00001f));
            Assert.That(W.WaveMath.Speed(40f), Is.EqualTo(7.898654f).Within(0.00001f));
            float period = 10f / W.WaveMath.Speed(10f);
            Vector4[] waves = { new Vector4(1, 0, 0.5f, 10) };
            Vector3 before = W.WaveMath.Evaluate(Vector3.zero, 0f, waves, out _);
            Vector3 after = W.WaveMath.Evaluate(Vector3.zero, period, waves, out _);
            Assert.That(Vector3.Distance(before, after), Is.LessThan(0.00001f));
        }

        [Test]
        public void Flow03_斜めの向きを長さ一にそろえ移動を二方向に配る()
        {
            Vector3 point = W.WaveMath.Evaluate(Vector3.zero, 0f,
                new[] { new Vector4(1, 1, 0.5f, 10) }, out Vector3 normal);
            Assert.That(point.x, Is.EqualTo(0.5626977f).Within(0.00001f));
            Assert.That(point.z, Is.EqualTo(0.5626977f).Within(0.00001f));
            Assert.That(normal.y, Is.EqualTo(0.8944272f).Within(0.00001f));
            Assert.That(normal.x, Is.EqualTo(-0.3162278f).Within(0.00001f));
        }

        [Test]
        public void Flow03_三波は変形前の同じ点で計算し傾きも合成する()
        {
            Vector4[] waves = { new Vector4(1, 0, 0.5f, 10),
                new Vector4(0, 1, 0.25f, 20), new Vector4(1, 1, 0.15f, 10) };
            Vector3 point = W.WaveMath.Evaluate(Vector3.zero, 0f, waves, out Vector3 normal);
            Assert.That(point.x, Is.EqualTo(0.964584f).Within(0.00001f));
            Assert.That(point.z, Is.EqualTo(0.964584f).Within(0.00001f));
            const float h = 0.001f;
            Vector3 dx = W.WaveMath.Evaluate(new Vector3(h, 0, 0), 0f, waves, out _) -
                W.WaveMath.Evaluate(new Vector3(-h, 0, 0), 0f, waves, out _);
            Vector3 dz = W.WaveMath.Evaluate(new Vector3(0, 0, h), 0f, waves, out _) -
                W.WaveMath.Evaluate(new Vector3(0, 0, -h), 0f, waves, out _);
            Assert.That(Vector3.Distance(normal, Vector3.Cross(dz / (2f * h), dx / (2f * h)).normalized),
                Is.LessThan(0.0001f));
            Vector4[] flat = { new Vector4(1, 0, 0, 10), new Vector4(0, 1, 0, 20),
                new Vector4(1, 1, 0, 10) };
            Vector3 anchor = new Vector3(2f, 0f, 3f);
            Assert.That(W.WaveMath.Evaluate(anchor, 1f, flat, out normal), Is.EqualTo(anchor));
            Assert.That(normal, Is.EqualTo(Vector3.up));
        }

        [Test]
        public void Flow03_格子を十分に分けGPUの変形を含む範囲を持つ()
        {
            Mesh mesh = W.WaveSurface.BuildMesh(100, 20f);
            try
            {
                Assert.That(mesh.vertexCount, Is.EqualTo(10201));
                Assert.That(mesh.triangles.Length, Is.EqualTo(60000));
                Assert.That(mesh.vertices[1].x - mesh.vertices[0].x, Is.EqualTo(0.2f).Within(0.00001f));
                Assert.That(mesh.bounds.size.y, Is.EqualTo(12f));
            }
            finally { Object.DestroyImmediate(mesh); }
        }

        [UnityTest]
        public IEnumerator Flow03_水色の面が描かれ時刻で実画素と輪郭が変わる()
        {
            var surface = CreateObject("Wave rendering").AddComponent<W.WaveSurface>();
            surface.View.enabled = false;
            surface.Animate = false;
            surface.PreviewTime = 0f;
            surface.Material.SetFloat("_Smoothness", 0.4f);
            surface.Apply();
            Camera camera = CreateCamera(new Vector3(14f, 12f, -18f), Vector3.zero, 12f);
            Assert.That(surface.Material.shader.name, Is.EqualTo("CSharpLearn/Flow/Waves"));
            Assert.That(surface.Material.FindPass("ShadowCaster"), Is.GreaterThanOrEqualTo(0));
            Assert.That(surface.Material.FindPass("DepthOnly"), Is.GreaterThanOrEqualTo(0));
            yield return WaitForRendering();
            Color32[] before = Capture(camera);
            Assert.That(before.Count(p => p.g > p.r * 1.3f && p.b > p.r * 1.3f && p.g > 55),
                Is.GreaterThan(10000), "Water must render cyan rather than an error shader or only background.");
            surface.PreviewTime = 1f;
            surface.Apply();
            yield return WaitForRendering();
            Color32[] after = Capture(camera);
            int changed = before.Zip(after, (a, b) => Mathf.Abs(a.r - b.r) +
                Mathf.Abs(a.g - b.g) + Mathf.Abs(a.b - b.b)).Count(delta => delta > 18);
            Assert.That(changed, Is.GreaterThan(3000), "GPU displacement and changed normals must affect the image.");
        }
    }
}
