using UnityEngine;

namespace CSharpLearn.Flow.Waves
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class WaveSurface : MonoBehaviour
    {
        public Vector4 WaveA = new Vector4(1f, 0f, 0.5f, 10f);
        public Vector4 WaveB = new Vector4(0f, 1f, 0.25f, 20f);
        public Vector4 WaveC = new Vector4(1f, 1f, 0.15f, 10f);
        public bool SineOnly;
        public bool Animate = true;
        public float PreviewTime;
        public Camera View { get; private set; }
        public Material Material { get; private set; }
        Mesh mesh;

        void Awake()
        {
            mesh = BuildMesh(100, 20f);
            GetComponent<MeshFilter>().sharedMesh = mesh;
            Material = new Material(Shader.Find("CSharpLearn/Flow/Waves"));
            GetComponent<MeshRenderer>().sharedMaterial = Material;
            var cameraObject = new GameObject("Wave camera");
            cameraObject.transform.SetParent(transform, false);
            View = cameraObject.AddComponent<Camera>();
            View.tag = "MainCamera";
            View.transform.localPosition = new Vector3(14f, 12f, -18f);
            View.transform.LookAt(transform.position);
            View.orthographic = true;
            View.orthographicSize = 12f;
            View.nearClipPlane = 0.1f;
            View.farClipPlane = 100f;
            View.clearFlags = CameraClearFlags.SolidColor;
            View.backgroundColor = new Color32(22, 34, 49, 255);
            var lightObject = new GameObject("Wave sunlight");
            lightObject.transform.SetParent(transform, false);
            var light = lightObject.AddComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.3f;
            light.transform.rotation = Quaternion.Euler(38f, -35f, 0f);
            light.shadows = LightShadows.Soft;
            Apply();
        }

        void Update() => Apply();

        public void Apply()
        {
            Material.SetVector("_WaveA", WaveA);
            Material.SetVector("_WaveB", WaveB);
            Material.SetVector("_WaveC", WaveC);
            Material.SetFloat("_SineOnly", SineOnly ? 1f : 0f);
            Material.SetFloat("_UsePreviewTime", Animate ? 0f : 1f);
            Material.SetFloat("_PreviewTime", PreviewTime);
        }

        public static Mesh BuildMesh(int resolution, float size)
        {
            var vertices = new Vector3[(resolution + 1) * (resolution + 1)];
            var indices = new int[resolution * resolution * 6];
            for (int z = 0; z <= resolution; z++)
            for (int x = 0; x <= resolution; x++)
                vertices[z * (resolution + 1) + x] = new Vector3(
                    (x / (float)resolution - 0.5f) * size, 0f,
                    (z / (float)resolution - 0.5f) * size);
            int next = 0;
            for (int z = 0; z < resolution; z++)
            for (int x = 0; x < resolution; x++)
            {
                int i = z * (resolution + 1) + x;
                indices[next++] = i;
                indices[next++] = i + resolution + 1;
                indices[next++] = i + 1;
                indices[next++] = i + 1;
                indices[next++] = i + resolution + 1;
                indices[next++] = i + resolution + 2;
            }
            var result = new Mesh { name = "Wave grid", vertices = vertices, triangles = indices };
            // GPUで動かす幅も含め、画面端で消えない大きさにします。
            result.bounds = new Bounds(Vector3.zero, new Vector3(size + 12f, 12f, size + 12f));
            return result;
        }

        void OnDestroy()
        {
            if (mesh) Destroy(mesh);
            if (Material) Destroy(Material);
        }
    }
}
