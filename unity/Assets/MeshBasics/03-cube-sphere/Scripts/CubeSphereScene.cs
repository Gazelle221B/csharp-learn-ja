using UnityEngine;

namespace CSharpLearn.MeshBasics.CubeSphere
{
    public sealed class CubeSphereScene : MonoBehaviour
    {
        public int gridSize = 10;
        public float radius = 1f;
        public bool useNormalizedMapping;
        public CubeSphere Sphere { get; private set; }
        public CubeSphere Cube => Sphere;
        public Camera ViewCamera { get; private set; }
        public Material[] Materials { get; private set; }
        Texture2D texture;

        void Awake() { Build(); }

        public static CubeSphereScene Create(int gridSize = 10, float radius = 1f, bool useNormalizedMapping = false)
        {
            var root = new GameObject("Mesh Basics 03");
            root.SetActive(false);
            var scene = root.AddComponent<CubeSphereScene>();
            scene.gridSize = gridSize; scene.radius = radius; scene.useNormalizedMapping = useNormalizedMapping;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (Sphere != null) return;
            var cubeObject = new GameObject("Cube Sphere");
            cubeObject.SetActive(false);
            cubeObject.transform.SetParent(transform, false);
            Sphere = cubeObject.AddComponent<CubeSphere>();
            Sphere.gridSize = gridSize; Sphere.radius = radius; Sphere.useNormalizedMapping = useNormalizedMapping;
            Sphere.Generate();
            gridSize = Sphere.gridSize; radius = Sphere.radius; useNormalizedMapping = Sphere.useNormalizedMapping;
            cubeObject.SetActive(true);
            texture = CreateGridTexture();
            Materials = new[] {
                CreateMaterial("CubeSphereZ", "_FACES_Z", 2f, new Color(0.18f, 0.48f, 0.95f)),
                CreateMaterial("CubeSphereX", "_FACES_X", 0f, new Color(1f, 0.35f, 0.12f)),
                CreateMaterial("CubeSphereY", "_FACES_Y", 1f, new Color(0.12f, 0.85f, 0.55f))
            };
            Sphere.GetComponent<MeshRenderer>().sharedMaterials = Materials;
            Vector3 center = Sphere.transform.position;
            var cameraObject = new GameObject("MainCamera", typeof(Camera));
            cameraObject.transform.SetParent(transform, false);
            cameraObject.tag = "MainCamera";
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.nearClipPlane = 0.01f;
            ViewCamera.farClipPlane = Mathf.Max(100f, radius * 20f);
            ViewCamera.transform.position = center + new Vector3(-3f, 2.2f, -4f) * radius;
            ViewCamera.transform.LookAt(center);
            ViewCamera.orthographic = true;
            ViewCamera.orthographicSize = radius * 1.45f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color(0.035f, 0.055f, 0.09f);
            var lightObject = new GameObject("Cube Sphere Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            Light light = lightObject.GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.6f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.Euler(45f, 35f, 0f);
        }

        Material CreateMaterial(string name, string keyword, float face, Color color)
        {
            Material template = Resources.Load<Material>(name);
            var material = template != null ? new Material(template) : new Material(Shader.Find("Custom/Mesh Basics/Cube Sphere Grid"));
            material.name = name;
            material.EnableKeyword(keyword);
            material.SetFloat("_Faces", face);
            material.SetColor("_BaseColor", color);
            material.SetTexture("_BaseMap", texture);
            return material;
        }

        public static Texture2D CreateGridTexture()
        {
            const int resolution = 64;
            var result = new Texture2D(resolution, resolution, TextureFormat.RGBA32, false) {
                name = "Cube Sphere Repeating Grid", wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Bilinear
            };
            var pixels = new Color[resolution * resolution];
            for (int y = 0; y < resolution; y++)
                for (int x = 0; x < resolution; x++)
                    pixels[x + y * resolution] = x < 3 || y < 3 || x > 60 || y > 60 ? new Color(0.13f, 0.17f, 0.23f) : Color.white;
            result.SetPixels(pixels);
            result.Apply();
            return result;
        }

        void OnDestroy()
        {
            if (Materials != null) foreach (Material material in Materials) if (material != null) DestroyImmediate(material);
            if (texture != null) DestroyImmediate(texture);
        }
    }
}
