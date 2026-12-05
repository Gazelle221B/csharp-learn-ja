using UnityEngine;

namespace CSharpLearn.Flow.TextureDistortion
{
    public sealed class FlowScene : MonoBehaviour
    {
        public bool AutomaticTime = true;
        public Material Water { get; private set; }
        public Camera Camera { get; private set; }
        Texture2D flow, derivative, pattern, height;
        Material border;
        float clock;

        void Awake()
        {
            flow = FlowTextures.Create(0);
            derivative = FlowTextures.Create(1);
            pattern = FlowTextures.Create(2);
            height = FlowTextures.Create(3);
            Water = new Material(Shader.Find("Flow/Texture Distortion URP"));
            Water.SetTexture("_FlowMap", flow);
            Water.SetTexture("_DerivHeightMap", derivative);
            Water.SetTexture("_MainTex", height);
            var plane = GameObject.CreatePrimitive(PrimitiveType.Plane);
            plane.name = "Flowing surface";
            plane.transform.SetParent(transform, false);
            plane.GetComponent<Renderer>().sharedMaterial = Water;
            Destroy(plane.GetComponent<Collider>());
            border = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            border.SetColor("_BaseColor", new Color(0.18f, 0.24f, 0.29f));
            for (int i = 0; i < 4; i++)
            {
                var edge = GameObject.CreatePrimitive(PrimitiveType.Cube);
                edge.name = "Pool border";
                edge.transform.SetParent(transform, false);
                bool horizontal = i < 2;
                edge.transform.localScale = horizontal ? new Vector3(10.5f, 0.3f, 0.25f) : new Vector3(0.25f, 0.3f, 10.5f);
                edge.transform.localPosition = horizontal ? new Vector3(0f, -0.08f, i == 0 ? -5.15f : 5.15f)
                    : new Vector3(i == 2 ? -5.15f : 5.15f, -0.08f, 0f);
                edge.GetComponent<Renderer>().sharedMaterial = border;
            }
            Camera = new GameObject("Flow camera").AddComponent<Camera>();
            Camera.transform.SetParent(transform, false);
            Camera.transform.SetPositionAndRotation(new Vector3(8f, 10f, -10f), Quaternion.LookRotation(new Vector3(-8f, -10f, 10f)));
            Camera.orthographic = true;
            Camera.orthographicSize = 7.5f;
            Camera.clearFlags = CameraClearFlags.SolidColor;
            Camera.backgroundColor = new Color(0.035f, 0.06f, 0.09f);
            var light = new GameObject("Flow sunlight").AddComponent<Light>();
            light.transform.SetParent(transform, false);
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(50f, 150f, 0f);
            light.intensity = 2f;
            SetPresentation(0);
        }

        void Update()
        {
            if (AutomaticTime) { clock += Time.deltaTime; SetTime(clock); }
        }

        public void SetTime(float seconds) => Water.SetFloat("_FlowTime", seconds);

        public void SetPresentation(int mode)
        {
            Water.SetFloat("_DebugMode", mode == 3 ? 2f : mode == 1 || mode == 2 ? 1f : 0f);
            Water.SetTexture("_MainTex", mode == 1 || mode == 2 ? pattern : height);
            Water.SetFloat("_FlowStrength", mode == 1 ? 0f : 0.2f);
            Water.SetFloat("_Tiling", mode == 1 || mode == 2 ? 1f : 3f);
            Water.SetFloat("_UJump", 0.24f);
            Water.SetFloat("_VJump", 5f / 24f);
            SetTime(mode == 2 ? 0.6f : 0f);
        }

        void OnDestroy()
        {
            Destroy(Water); Destroy(border);
            Destroy(flow); Destroy(derivative); Destroy(pattern); Destroy(height);
        }
    }
}
