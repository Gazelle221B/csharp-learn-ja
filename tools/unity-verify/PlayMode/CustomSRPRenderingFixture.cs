using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public abstract class CustomSRPRenderingFixture
    {
        protected const int Size = 64;
        private readonly List<Object> resources = new();
        private RenderPipelineAsset previousDefault;
        private RenderPipelineAsset previousQuality;
        private bool previousBatcher;
        private bool previousLinearLightIntensity;
        private Material previousSkybox;
        protected Camera Camera;
        protected RenderTexture Target;
        protected abstract RenderPipelineAsset CreatePipeline();
        protected abstract string ShaderName { get; }
        protected RenderPipelineAsset Pipeline;

        [SetUp]
        public void SaveRenderingEnvironment()
        {
            previousDefault = GraphicsSettings.defaultRenderPipeline;
            previousQuality = QualitySettings.renderPipeline;
            previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            previousLinearLightIntensity = GraphicsSettings.lightsUseLinearIntensity;
            previousSkybox = RenderSettings.skybox;
            Pipeline = Track(CreatePipeline());
            GraphicsSettings.defaultRenderPipeline = Pipeline;
            QualitySettings.renderPipeline = Pipeline;
            Camera = Track(new GameObject("Custom SRP pixel camera")).AddComponent<Camera>();
            Camera.transform.position = new Vector3(0f, 0f, -5f);
            Camera.orthographic = true;
            Camera.orthographicSize = 2f;
            Camera.nearClipPlane = 0.1f;
            Camera.farClipPlane = 20f;
            Camera.cullingMask = 1 << 30;
            Camera.clearFlags = CameraClearFlags.SolidColor;
            Camera.backgroundColor = Color.black;
            Camera.allowHDR = false;
            Camera.allowMSAA = false;
            Target = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear));
            Target.Create();
            Camera.targetTexture = Target;
        }

        [UnityTearDown]
        public IEnumerator RestoreRenderingEnvironment()
        {
            // Restore both overrides even when an assertion or shader compilation fails.
            RestorePipeline();
            foreach (Object resource in resources)
                if (resource is GameObject instance)
                    foreach (Camera camera in instance.GetComponentsInChildren<Camera>())
                    {
                        camera.enabled = false;
                        camera.targetTexture = null;
                    }
            foreach (Object resource in resources)
                if (resource != null) Object.DestroyImmediate(resource);
            resources.Clear();
            yield return null;
            yield return null;
            Assert.That(GraphicsSettings.defaultRenderPipeline, Is.SameAs(previousDefault));
            Assert.That(QualitySettings.renderPipeline, Is.SameAs(previousQuality));
            Assert.That(GraphicsSettings.useScriptableRenderPipelineBatching, Is.EqualTo(previousBatcher));
            Assert.That(GraphicsSettings.lightsUseLinearIntensity, Is.EqualTo(previousLinearLightIntensity));
        }

        protected void RestorePipeline()
        {
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            RenderSettings.skybox = previousSkybox;
        }

        protected T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        protected Material Material(Color color, string shaderName = null)
        {
            Shader shader = Shader.Find(shaderName ?? ShaderName);
            Assert.That(shader, Is.Not.Null, shaderName ?? ShaderName);
            Assert.That(shader.isSupported, Is.True);
            var material = Track(new Material(shader));
            material.SetColor("_BaseColor", color);
            if (material.HasProperty("_Metallic")) material.SetFloat("_Metallic", 0f);
            if (material.HasProperty("_Smoothness")) material.SetFloat("_Smoothness", 0f);
            return material;
        }

        protected MeshRenderer Quad(Color color, float z = 0f, Material material = null)
        {
            GameObject instance = Track(GameObject.CreatePrimitive(PrimitiveType.Quad));
            instance.name = "Pixel test quad";
            instance.layer = 30;
            instance.transform.position = new Vector3(0f, 0f, z);
            instance.transform.localScale = Vector3.one * 3f;
            var renderer = instance.GetComponent<MeshRenderer>();
            renderer.sharedMaterial = material ?? Material(color);
            return renderer;
        }

        protected Light Directional(Color color, Vector3 direction)
        {
            Light light = Track(new GameObject("Pixel test directional light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.color = color;
            light.intensity = 1f;
            light.cullingMask = 1 << 30;
            light.transform.rotation = Quaternion.LookRotation(-direction);
            return light;
        }

        protected void BlueSkybox()
        {
            var cube = Track(new Cubemap(2, TextureFormat.RGBA32, false));
            for (int face = 0; face < 6; face++)
                cube.SetPixels(new[] { Color.blue, Color.blue, Color.blue, Color.blue }, (CubemapFace)face);
            cube.Apply();
            Material sky = Material(Color.white, "Skybox/Cubemap");
            sky.SetTexture("_Tex", cube);
            sky.SetColor("_Tint", Color.white);
            sky.SetFloat("_Exposure", 1f);
            RenderSettings.skybox = sky;
            Camera.clearFlags = CameraClearFlags.Skybox;
        }

        protected static IEnumerator Frames()
        {
            for (int frame = 0; frame < 5; frame++) yield return null;
        }

        protected Color Pixel(int x = Size / 2, int y = Size / 2) => Pixels()[y * Size + x];

        protected Color[] Pixels()
        {
            var previous = RenderTexture.active;
            var image = new Texture2D(Size, Size, TextureFormat.RGB24, false, true);
            try
            {
                RenderTexture.active = Target;
                image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0);
                image.Apply();
                return image.GetPixels();
            }
            finally
            {
                RenderTexture.active = previous;
                Object.DestroyImmediate(image);
            }
        }

        protected static void AssertColor(Color actual, Color expected, float tolerance = 0.035f)
        {
            Assert.That(actual.r, Is.EqualTo(expected.r).Within(tolerance), "red");
            Assert.That(actual.g, Is.EqualTo(expected.g).Within(tolerance), "green");
            Assert.That(actual.b, Is.EqualTo(expected.b).Within(tolerance), "blue");
        }

        protected static void Transparent(Material material)
        {
            material.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            material.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
            material.SetFloat("_ZWrite", 0f);
            material.renderQueue = (int)RenderQueue.Transparent;
        }
    }
}
