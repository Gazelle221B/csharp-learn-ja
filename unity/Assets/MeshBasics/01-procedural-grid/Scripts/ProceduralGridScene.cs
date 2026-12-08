using UnityEngine;

namespace CSharpLearn.MeshBasics.ProceduralGrid
{
    public sealed class ProceduralGridScene : MonoBehaviour
    {
        public int xSize = 10, ySize = 5;
        public ProceduralGrid Grid { get; private set; }
        public Camera ViewCamera { get; private set; }
        public Material GridMaterial { get; private set; }
        Texture2D baseMap, normalMap;

        void Awake() { Build(); }

        public static ProceduralGridScene Create(int xSize = 10, int ySize = 5)
        {
            var root = new GameObject("Mesh Basics 01");
            root.SetActive(false);
            var scene = root.AddComponent<ProceduralGridScene>();
            scene.xSize = xSize;
            scene.ySize = ySize;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (Grid != null) return;
            var gridObject = new GameObject("Procedural Grid");
            gridObject.SetActive(false);
            gridObject.transform.SetParent(transform, false);
            Grid = gridObject.AddComponent<ProceduralGrid>();
            Grid.xSize = xSize;
            Grid.ySize = ySize;
            Grid.Generate();
            xSize = Grid.xSize; ySize = Grid.ySize;
            gridObject.SetActive(true);
            baseMap = CreateBaseMap(xSize, ySize);
            normalMap = CreateNormalMap(xSize, ySize);
            GridMaterial = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Grid Lit" };
            GridMaterial.SetTexture("_BaseMap", baseMap);
            GridMaterial.SetTexture("_BumpMap", normalMap);
            GridMaterial.SetFloat("_BumpScale", 1f);
            GridMaterial.SetFloat("_Smoothness", 0.25f);
            GridMaterial.EnableKeyword("_NORMALMAP");
            Grid.GetComponent<MeshRenderer>().sharedMaterial = GridMaterial;
            var cameraObject = new GameObject("Grid Camera", typeof(Camera));
            cameraObject.transform.SetParent(transform, false);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.transform.position = new Vector3(xSize * 0.5f, ySize * 0.5f, -15f);
            ViewCamera.transform.rotation = Quaternion.identity;
            ViewCamera.orthographic = true;
            ViewCamera.orthographicSize = Mathf.Max(ySize * 0.64f, xSize * 0.43f);
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color(0.035f, 0.055f, 0.09f);
            var lightObject = new GameObject("Grid Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            Light light = lightObject.GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.3f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.Euler(25f, -25f, 0f);
        }

        public static Texture2D CreateBaseMap(int columns = 10, int rows = 5)
        {
            const int resolution = 256;
            var texture = new Texture2D(resolution, resolution, TextureFormat.RGBA32, false) { name = "Generated UV Grid", wrapMode = TextureWrapMode.Clamp };
            var pixels = new Color[resolution * resolution];
            for (int y = 0; y < resolution; y++)
                for (int x = 0; x < resolution; x++)
                {
                    float u = (float)x / (resolution - 1), v = (float)y / (resolution - 1);
                    float edge = Mathf.Min(Mathf.Repeat(u * columns, 1f), Mathf.Repeat(v * rows, 1f));
                    pixels[x + y * resolution] = edge < 0.055f ? new Color(0.08f, 0.13f, 0.18f) : new Color(0.18f + u * 0.72f, 0.3f + v * 0.6f, 0.8f - u * 0.4f);
                }
            texture.SetPixels(pixels);
            texture.Apply();
            return texture;
        }

        public static Texture2D CreateNormalMap(int columns = 10, int rows = 5)
        {
            const int resolution = 256;
            var texture = new Texture2D(resolution, resolution, TextureFormat.RGBA32, false, true) { name = "Generated Tangent Normal", wrapMode = TextureWrapMode.Clamp };
            var pixels = new Color[resolution * resolution];
            for (int y = 0; y < resolution; y++)
                for (int x = 0; x < resolution; x++)
                {
                    float nx = Mathf.Sin((float)x / (resolution - 1) * columns * Mathf.PI * 2f) * 0.35f;
                    float ny = Mathf.Sin((float)y / (resolution - 1) * rows * Mathf.PI * 2f) * 0.35f;
                    float nz = Mathf.Sqrt(1f - nx * nx - ny * ny);
                    // R=1 and A=encoded X also support Unity's RG-or-AG unpacking path.
                    pixels[x + y * resolution] = new Color(1f, ny * 0.5f + 0.5f, nz * 0.5f + 0.5f, nx * 0.5f + 0.5f);
                }
            texture.SetPixels(pixels);
            texture.Apply();
            return texture;
        }

        void OnDestroy()
        {
            if (GridMaterial != null) DestroyImmediate(GridMaterial);
            if (baseMap != null) DestroyImmediate(baseMap);
            if (normalMap != null) DestroyImmediate(normalMap);
        }
    }
}
