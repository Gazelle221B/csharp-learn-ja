using UnityEngine;

namespace CSharpLearn.Flow.DirectionalFlow
{
    public sealed class FlowScene : MonoBehaviour
    {
        [SerializeField] bool automaticTime = true;
        [SerializeField] float elapsedTime;
        [SerializeField] bool dualGrid = true;
        [SerializeField, Min(1f)] float gridResolution = 10f;
        int currentDebugMode;
        Material waterMaterial;
        Texture2D flowTexture, rippleTexture;
        Mesh surfaceMesh;
        Light sceneLight, previousSun;
        public Camera Camera { get; private set; }
        public Material Material => waterMaterial;
        public bool AutomaticTime { get => automaticTime; set => automaticTime = value; }

        void Awake()
        {
            var shader = Shader.Find("CSharpLearn/Flow/02 Directional Flow");
            if (!shader) throw new System.InvalidOperationException("Directional Flow shader was not found.");
            waterMaterial = new Material(shader);
            // 高さの二乗で暗くなる分を材質の色で補い、小さな画面でも波紋を読めるようにします。
            waterMaterial.SetColor("_Color", new Color(0.64f,4f,4.8f,1f));
            flowTexture = FlowTextures.CreateFlow();
            rippleTexture = FlowTextures.CreateRipples();
            waterMaterial.SetTexture("_FlowMap", flowTexture);
            waterMaterial.SetTexture("_MainTex", rippleTexture);
            var surface = new GameObject("Directional water surface");
            surface.transform.SetParent(transform, false);
            surfaceMesh = new Mesh { name = "Water UV plane" };
            surfaceMesh.vertices = new[] { new Vector3(-5,0,-5), new Vector3(5,0,-5), new Vector3(-5,0,5), new Vector3(5,0,5) };
            surfaceMesh.uv = new[] { Vector2.zero, Vector2.right, Vector2.up, Vector2.one };
            surfaceMesh.normals = new[] { Vector3.up, Vector3.up, Vector3.up, Vector3.up };
            var tangent = new Vector4(1,0,0,-1);
            surfaceMesh.tangents = new[] { tangent, tangent, tangent, tangent };
            surfaceMesh.triangles = new[] { 0,2,1, 1,2,3 };
            surfaceMesh.RecalculateBounds();
            surface.AddComponent<MeshFilter>().sharedMesh = surfaceMesh;
            surface.AddComponent<MeshRenderer>().sharedMaterial = waterMaterial;
            var cameraObject = new GameObject("Main Camera");
            cameraObject.transform.SetParent(transform, false);
            Camera = cameraObject.AddComponent<Camera>();
            Camera.tag = "MainCamera";
            Camera.transform.SetPositionAndRotation(new Vector3(0,8,-7), Quaternion.LookRotation(new Vector3(0,-8,7)));
            Camera.orthographic = true;
            Camera.orthographicSize = 6.5f;
            Camera.nearClipPlane = 0.05f;
            Camera.backgroundColor = new Color(0.025f,0.045f,0.07f);
            Camera.clearFlags = CameraClearFlags.SolidColor;
            var lightObject = new GameObject("Water light");
            lightObject.transform.SetParent(transform, false);
            var light = lightObject.AddComponent<Light>();
            light.type = LightType.Directional;
            sceneLight = light;
            previousSun = RenderSettings.sun;
            RenderSettings.sun = sceneLight;
            light.intensity = 2f;
            light.transform.rotation = Quaternion.Euler(38,-25,0);
            Configure(0f, dualGrid, gridResolution);
        }

        void Update()
        {
            if (automaticTime) elapsedTime += Time.deltaTime;
            Configure(elapsedTime, dualGrid, gridResolution, currentDebugMode);
        }

        public void Configure(float time, bool useDualGrid, float resolution = 10f, int debugMode = 0)
        {
            currentDebugMode = debugMode;
            elapsedTime = time;
            dualGrid = useDualGrid;
            gridResolution = Mathf.Max(1f, resolution);
            if (!waterMaterial) return;
            waterMaterial.SetFloat("_ManualTime", elapsedTime);
            waterMaterial.SetFloat("_GridResolution", gridResolution);
            waterMaterial.SetFloat("_DebugMode", debugMode);
            waterMaterial.SetFloat("_DualGrid", dualGrid ? 1f : 0f);
            if (dualGrid) waterMaterial.EnableKeyword("_DUAL_GRID");
            else waterMaterial.DisableKeyword("_DUAL_GRID");
        }

        void OnDestroy()
        {
            if (RenderSettings.sun == sceneLight) RenderSettings.sun = previousSun;
            Destroy(waterMaterial);
            Destroy(flowTexture);
            Destroy(rippleTexture);
            Destroy(surfaceMesh);
        }
    }
}
