using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.Flow.LookingThroughWater
{
    public sealed class WaterScene : MonoBehaviour
    {
        readonly List<Object> resources = new List<Object>();
        Texture2D distortionFlow, distortionDerivatives, directionalFlow, directionalDerivatives;
        public Camera Camera { get; private set; }
        public Material Water { get; private set; }
        public Renderer Surface { get; private set; }
        public bool AutomaticTime = true;
        public float TimeValue;

        void Start()
        {
            if (!Camera) Build();
        }

        public void Build()
        {
            if (Camera) return;
            var cameraObject = new GameObject("Water camera");
            cameraObject.transform.SetParent(transform, false);
            Camera = cameraObject.AddComponent<Camera>();
            Camera.tag = "MainCamera";
            Camera.transform.position = new Vector3(8f, 8f, -11f);
            Camera.transform.LookAt(new Vector3(0f, -1.1f, 0f));
            Camera.fieldOfView = 42f;
            Camera.nearClipPlane = 0.1f;
            Camera.farClipPlane = 60f;
            Camera.clearFlags = CameraClearFlags.SolidColor;
            Camera.backgroundColor = new Color(0.035f, 0.065f, 0.1f);
            Camera.allowMSAA = false;
            Camera.allowHDR = false;
            var cameraData = Camera.GetUniversalAdditionalCameraData();
            cameraData.requiresDepthTexture = true;
            cameraData.requiresColorTexture = true;

            var lightObject = new GameObject("Sun");
            lightObject.transform.SetParent(transform, false);
            var light = lightObject.AddComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1f;
            light.transform.rotation = Quaternion.Euler(60f, -145f, 0f);

            Material pale = Material("Universal Render Pipeline/Lit", new Color(0.72f, 0.63f, 0.42f));
            Material dark = Material("Universal Render Pipeline/Lit", new Color(0.25f, 0.32f, 0.28f));
            for (int z = 0; z < 8; z++)
            for (int x = 0; x < 8; x++)
            {
                float depth = 0.4f + z * 0.4f;
                Primitive(PrimitiveType.Cube, "Depth step", new Vector3(x - 3.5f, -depth - 0.2f, z - 3.5f),
                    new Vector3(1f, 0.4f, 1f), (x + z) % 2 == 0 ? pale : dark);
            }
            Material stone = Material("Universal Render Pipeline/Lit", new Color(0.8f, 0.3f, 0.12f));
            Primitive(PrimitiveType.Sphere, "Above and below water", new Vector3(-1.8f, -0.15f, -1.8f), Vector3.one * 1.5f, stone);
            Primitive(PrimitiveType.Sphere, "Deep sphere", new Vector3(1.6f, -2f, 1.4f), Vector3.one * 1.5f, stone);
            Material plant = Material("Universal Render Pipeline/Lit", new Color(0.18f, 0.5f, 0.17f));
            for (int i = 0; i < 7; i++)
                Primitive(PrimitiveType.Capsule, "Submerged marker", new Vector3(-2.8f + i * 0.85f, -1f, 0.5f),
                    new Vector3(0.15f, 0.6f, 0.15f), plant);

            Water = Material("CSharpLearn/Flow/LookingThroughWater", new Color(0.15f, 0.32f, 0.43f, 0.18f));
            distortionFlow = GenerateFlow();
            distortionDerivatives = GenerateDerivatives();
            directionalFlow = GenerateDirectionalFlow();
            directionalDerivatives = GenerateDirectionalRipples();
            Water.SetTexture("_Albedo", GenerateAlbedo());
            Surface = Primitive(PrimitiveType.Quad, "Water surface", Vector3.zero,
                Vector3.one * 8f, Water).GetComponent<Renderer>();
            Surface.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            Surface.shadowCastingMode = ShadowCastingMode.Off;
            Surface.receiveShadows = false;
            SetStage(2);
        }

        public void SetStage(int stage)
        {
            Surface.enabled = stage != 0;
            Water.SetFloat("_WaterFogDensity", stage == 1 ? 0.8f : 0.15f);
            Water.SetFloat("_RefractionStrength", stage >= 2 ? 0.25f : 0f);
            Water.SetFloat("_Directional", stage == 3 ? 1f : 0f);
            Water.SetFloat("_FlowStrength", stage == 3 ? 0.1f : 0.2f);
            Water.SetTexture("_FlowMap", stage == 3 ? directionalFlow : distortionFlow);
            Water.SetTexture("_DerivativeMap", stage == 3 ? directionalDerivatives : distortionDerivatives);
            SetTime(0.35f);
        }

        public void SetTime(float time)
        {
            TimeValue = time;
            Water.SetFloat("_FlowTime", time);
        }

        void Update()
        {
            if (Water && AutomaticTime) SetTime(TimeValue + Time.deltaTime * 0.25f);
        }

        Material Material(string shaderName, Color color)
        {
            var material = new Material(Shader.Find(shaderName));
            material.SetColor("_BaseColor", color);
            resources.Add(material);
            return material;
        }

        GameObject Primitive(PrimitiveType type, string name, Vector3 position, Vector3 scale, Material material)
        {
            var item = GameObject.CreatePrimitive(type);
            item.name = name;
            item.transform.SetParent(transform, false);
            item.transform.position = position;
            item.transform.localScale = scale;
            item.GetComponent<Renderer>().sharedMaterial = material;
            Destroy(item.GetComponent<Collider>());
            return item;
        }

        Texture2D GenerateFlow()
        {
            const int size = 64;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false, true);
            texture.name = "Generated flow and phase";
            texture.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float u = x / (float)size, v = y / (float)size;
                float angle = Mathf.Sin(v * Mathf.PI * 2f) * 0.7f;
                texture.SetPixel(x, y, new Color(0.5f + Mathf.Cos(angle) * 0.4f,
                    0.5f + Mathf.Sin(angle) * 0.4f, 0.8f, (Mathf.Sin(u * 12.56637f) * Mathf.Cos(v * 12.56637f) + 1f) * 0.5f));
            }
            texture.Apply();
            resources.Add(texture);
            return texture;
        }

        Texture2D GenerateDerivatives()
        {
            const int size = 128;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true);
            texture.name = "Generated height and slopes";
            texture.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float u = x * Mathf.PI * 8f / size, v = y * Mathf.PI * 8f / size;
                float h = Mathf.Sin(u) * Mathf.Cos(v);
                texture.SetPixel(x, y, new Color(0.5f + Mathf.Cos(u) * Mathf.Cos(v) * 0.5f,
                    0.5f - Mathf.Sin(u) * Mathf.Sin(v) * 0.5f, h * 0.5f + 0.5f, 1f));
            }
            texture.Apply();
            resources.Add(texture);
            return texture;
        }

        Texture2D GenerateAlbedo()
        {
            const int size = 128;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true);
            texture.name = "Generated ripple color";
            texture.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float h = Mathf.Sin(x * Mathf.PI * 8f / size) * Mathf.Cos(y * Mathf.PI * 8f / size);
                float value = 0.6f + 0.4f * h;
                texture.SetPixel(x, y, new Color(value, value, value, 1f));
            }
            texture.Apply();
            resources.Add(texture);
            return texture;
        }

        Texture2D GenerateDirectionalFlow()
        {
            const int size = 128;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true);
            texture.name = "Generated directional flow";
            texture.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                float angle = 0.9f * Mathf.Sin(2f * Mathf.PI * u) + 0.6f * Mathf.Cos(2f * Mathf.PI * v);
                float speed = 0.55f + 0.35f * Mathf.Sin(2f * Mathf.PI * (u + v));
                texture.SetPixel(x, y, new Color(Mathf.Sin(angle) * 0.5f + 0.5f,
                    Mathf.Cos(angle) * 0.5f + 0.5f, speed, 1f));
            }
            texture.Apply();
            resources.Add(texture);
            return texture;
        }

        Texture2D GenerateDirectionalRipples()
        {
            const int size = 256;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true);
            texture.name = "Generated directional slopes RG height B";
            texture.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                float angle = 2f * Mathf.PI * (4f * v + 0.25f * Mathf.Sin(2f * Mathf.PI * u));
                float height = 0.5f + 0.4f * Mathf.Sin(angle);
                float dy = 0.4f * Mathf.Cos(angle) * 8f * Mathf.PI * 0.025f;
                float dx = 0.4f * Mathf.Cos(angle) * Mathf.PI * Mathf.PI * Mathf.Cos(2f * Mathf.PI * u) * 0.025f;
                texture.SetPixel(x, y, new Color(dx * 0.5f + 0.5f, dy * 0.5f + 0.5f, height, 1f));
            }
            texture.Apply();
            resources.Add(texture);
            return texture;
        }

        void OnDestroy()
        {
            foreach (Object resource in resources) if (resource) Destroy(resource);
        }
    }
}
