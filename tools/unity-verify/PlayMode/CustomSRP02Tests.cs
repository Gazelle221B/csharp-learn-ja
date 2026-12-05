using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.DrawCalls;

namespace UnityVerify
{
    public sealed class CustomSRP02Tests : CustomSRPRenderingFixture
    {
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/02 Unlit";

        [Test]
        public void CustomSRP02_Presentationは割り当て済みのアセットを変更し無効化で元に戻す()
        {
            var asset = (S.CustomRenderPipelineAsset)Pipeline;
            asset.UseSRPBatcher = false;
            asset.UseGPUInstancing = true;
            Assert.That(GraphicsSettings.currentRenderPipeline, Is.SameAs(asset));
            var owner = Track(new GameObject("Custom SRP 02 presentation"));
            var scene = owner.AddComponent<S.CustomSRPScene>();
            Assert.That(scene.Pipeline, Is.SameAs(asset));
            Assert.That(asset.UseSRPBatcher, Is.True);
            Assert.That(asset.UseGPUInstancing, Is.False);

            scene.SetPresentation(2);
            Assert.That(asset.UseSRPBatcher, Is.False);
            Assert.That(asset.UseGPUInstancing, Is.True);

            scene.SetPresentation(1);
            Assert.That(asset.UseSRPBatcher, Is.True);
            Assert.That(asset.UseGPUInstancing, Is.False);

            scene.enabled = false;
            Assert.That(GraphicsSettings.currentRenderPipeline, Is.SameAs(asset));
            Assert.That(asset.UseSRPBatcher, Is.False);
            Assert.That(asset.UseGPUInstancing, Is.True);
        }

        [UnityTest]
        public IEnumerator CustomSRP02_SRPBatcherの設定を描画へ反映する()
        {
            var asset = (S.CustomRenderPipelineAsset)Pipeline;
            asset.UseSRPBatcher = true;
            yield return Frames();
            Assert.That(GraphicsSettings.useScriptableRenderPipelineBatching, Is.True);
            asset.UseSRPBatcher = false;
            yield return Frames();
            Assert.That(GraphicsSettings.useScriptableRenderPipelineBatching, Is.False);
        }

        [UnityTest]
        public IEnumerator CustomSRP02_共有材質でも物ごとの色を描き分ける()
        {
            ((S.CustomRenderPipelineAsset)Pipeline).UseSRPBatcher = false;
            ((S.CustomRenderPipelineAsset)Pipeline).UseGPUInstancing = true;
            Material shared = Material(Color.white);
            shared.enableInstancing = true;
            MeshRenderer left = Quad(Color.white, 0f, shared);
            MeshRenderer right = Quad(Color.white, 0f, shared);
            left.transform.position = Vector3.left;
            right.transform.position = Vector3.right;
            left.transform.localScale = right.transform.localScale = Vector3.one * 1.5f;
            var properties = new MaterialPropertyBlock();
            properties.SetColor("_BaseColor", Color.red);
            left.SetPropertyBlock(properties);
            properties.SetColor("_BaseColor", Color.green);
            right.SetPropertyBlock(properties);
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.red);
            AssertColor(Pixel(48, 32), Color.green);
        }

        [UnityTest]
        public IEnumerator CustomSRP02_千二十三個の行列と色を一括して描く()
        {
            ((S.CustomRenderPipelineAsset)Pipeline).UseSRPBatcher = false;
            ((S.CustomRenderPipelineAsset)Pipeline).UseGPUInstancing = true;
            Material material = Material(Color.white);
            material.enableInstancing = true;
            var meshSource = Track(GameObject.CreatePrimitive(PrimitiveType.Sphere));
            meshSource.SetActive(false);
            var owner = Track(new GameObject("Explicit instance ball"));
            owner.layer = 30;
            var ball = owner.AddComponent<S.MeshBall>();
            ball.Mesh = meshSource.GetComponent<MeshFilter>().sharedMesh;
            ball.Material = material;
            Camera.transform.position = new Vector3(0f, 0f, -12f);
            Camera.orthographicSize = 6f;
            Camera.farClipPlane = 30f;
            Assert.That(ball.Matrices.Count, Is.EqualTo(1023));
            Assert.That(ball.Colors.Count, Is.EqualTo(1023));
            yield return Frames();
            int colored = 0;
            int differentChannels = 0;
            foreach (Color pixel in Pixels())
            {
                if (pixel.maxColorComponent > 0.1f) colored++;
                if (Mathf.Abs(pixel.r - pixel.g) > 0.1f) differentChannels++;
            }
            Assert.That(colored, Is.GreaterThan(80));
            Assert.That(differentChannels, Is.GreaterThan(30));
        }

        [UnityTest]
        public IEnumerator CustomSRP02_SRPBatcherで異なる材質の色を保つ()
        {
            ((S.CustomRenderPipelineAsset)Pipeline).UseSRPBatcher = true;
            MeshRenderer left = Quad(Color.red);
            MeshRenderer right = Quad(Color.green);
            left.transform.position = Vector3.left;
            right.transform.position = Vector3.right;
            left.transform.localScale = right.transform.localScale = Vector3.one * 1.5f;
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.red);
            AssertColor(Pixel(48, 32), Color.green);
        }

        [UnityTest]
        public IEnumerator CustomSRP02_半透明材質のアルファで背景と混ぜる()
        {
            Camera.backgroundColor = Color.blue;
            Material material = Material(new Color(1f, 0f, 0f, 0.25f));
            Transparent(material);
            Quad(Color.white, 0f, material);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.25f, 0f, 0.75f));
        }

        [UnityTest]
        public IEnumerator CustomSRP02_アルファがしきい値未満の画素を切り抜く()
        {
            Camera.backgroundColor = Color.blue;
            var map = Track(new Texture2D(2, 1, TextureFormat.RGBA32, false, true));
            map.filterMode = FilterMode.Point;
            map.SetPixel(0, 0, new Color(1f, 0f, 0f, 0f));
            map.SetPixel(1, 0, Color.red);
            map.Apply();
            Material material = Material(Color.white);
            material.SetTexture("_BaseMap", map);
            material.SetFloat("_Cutoff", 0.5f);
            material.EnableKeyword("_CLIPPING");
            Quad(Color.white, 0f, material);
            yield return Frames();
            AssertColor(Pixel(20, 32), Color.blue);
            AssertColor(Pixel(44, 32), Color.red);
        }
    }
}
