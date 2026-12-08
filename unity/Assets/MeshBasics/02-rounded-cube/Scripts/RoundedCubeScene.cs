using UnityEngine;

namespace CSharpLearn.MeshBasics.RoundedCube
{
    public sealed class RoundedCubeScene : MonoBehaviour
    {
        public int xSize = 6, ySize = 4, zSize = 5;
        public float roundness = 1f;
        public RoundedCube Cube { get; private set; }
        public Camera ViewCamera { get; private set; }
        public Material[] Materials { get; private set; }
        Texture2D texture;

        void Awake() { Build(); }

        public static RoundedCubeScene Create(int xSize = 6, int ySize = 4, int zSize = 5, float roundness = 1f)
        {
            var root = new GameObject("Mesh Basics 02");
            root.SetActive(false);
            var scene = root.AddComponent<RoundedCubeScene>();
            scene.xSize = xSize; scene.ySize = ySize; scene.zSize = zSize; scene.roundness = roundness;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (Cube != null) return;
            var cubeObject = new GameObject("Rounded Cube");
            cubeObject.SetActive(false);
            cubeObject.transform.SetParent(transform, false);
            Cube = cubeObject.AddComponent<RoundedCube>();
            Cube.xSize = xSize; Cube.ySize = ySize; Cube.zSize = zSize; Cube.roundness = roundness;
            Cube.Generate();
            xSize = Cube.xSize; ySize = Cube.ySize; zSize = Cube.zSize; roundness = Cube.roundness;
            cubeObject.SetActive(true);
            texture = CreateGridTexture();
            Materials = new[] {
                CreateMaterial("RoundedCubeZ", "_FACES_Z", 2f, new Color(0.18f, 0.48f, 0.95f)),
                CreateMaterial("RoundedCubeX", "_FACES_X", 0f, new Color(1f, 0.35f, 0.12f)),
                CreateMaterial("RoundedCubeY", "_FACES_Y", 1f, new Color(0.12f, 0.85f, 0.55f))
            };
            Cube.GetComponent<MeshRenderer>().sharedMaterials = Materials;
            Vector3 center = new Vector3(xSize, ySize, zSize) * 0.5f;
            var cameraObject = new GameObject("Rounded Cube Camera", typeof(Camera));
            cameraObject.transform.SetParent(transform, false);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.transform.position = center + new Vector3(-10f, 8f, -12f);
            ViewCamera.transform.LookAt(center);
            ViewCamera.orthographic = true;
            ViewCamera.orthographicSize = Mathf.Max(xSize, Mathf.Max(ySize, zSize)) * 0.75f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color(0.035f, 0.055f, 0.09f);
            var lightObject = new GameObject("Rounded Cube Directional Light", typeof(Light));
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
            var material = template != null ? new Material(template) : new Material(Shader.Find("Custom/Rounded Cube Grid"));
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
                name = "Rounded Cube Repeating Grid", wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Bilinear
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
