using TMPro;
using UnityEngine;
using UnityEngine.Rendering;
namespace CSharpLearn.HexMap.Irregularity
{
    public sealed class HexMapScene : MonoBehaviour
    {
        [SerializeField] Material cellMaterial;
        [SerializeField] Texture2D noiseTexture;
        [SerializeField, Min(1)] int width = 6, height = 6;
        public HexGrid Grid { get; private set; }
        void Start()
        {
            Grid = Build(width, height, true, true, cellMaterial, noiseTexture);
            Grid.transform.SetParent(transform, false);
        }
        public static HexGrid Build(int width = 6, int height = 6, bool labels = true, bool controls = true, Material material = null, Texture2D noiseTexture = null)
        {
            var root = new GameObject("Hex Grid");
            HexGrid grid = root.AddComponent<HexGrid>();
            grid.Initialize(width, height, material, noiseTexture);
            Vector3 center = grid.Mesh.bounds.center;
            var cameraObject = new GameObject("Hex Camera", typeof(Camera));
            cameraObject.transform.SetParent(root.transform, false);
            cameraObject.tag = "MainCamera";
            Camera camera = cameraObject.GetComponent<Camera>();
            camera.transform.position = center + new Vector3(0, 125, -100);
            camera.transform.rotation = Quaternion.Euler(51.34f, 0, 0);
            camera.orthographic = true;
            camera.orthographicSize = Mathf.Max(height * 9f + 12f, width * 9f / camera.aspect + 12f);
            camera.nearClipPlane = 0.1f;
            camera.farClipPlane = 300f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color(0.035f, 0.055f, 0.09f);
            var lightObject = new GameObject("Hex Light", typeof(Light));
            lightObject.transform.SetParent(root.transform, false);
            Light light = lightObject.GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1;
            light.shadows = LightShadows.None;
            lightObject.transform.rotation = Quaternion.Euler(65, -25, 0);
            if (labels) CreateLabels(grid);
            if (controls)
            {
                HexMapEditor editor = root.AddComponent<HexMapEditor>();
                editor.Grid = grid;
                editor.InputCamera = camera;
                editor.BuildControls();
            }
            return grid;
        }
        static void CreateLabels(HexGrid grid)
        {
            foreach (HexCell cell in grid.Cells)
            {
                var labelObject = new GameObject("Coordinates", typeof(TextMeshPro));
                labelObject.transform.SetParent(cell.transform, false);
                labelObject.transform.localPosition = new Vector3(0, 0.15f, 0);
                labelObject.transform.localRotation = Quaternion.Euler(90, 0, 0);
                TextMeshPro label = labelObject.GetComponent<TextMeshPro>();
                label.text = cell.Coordinates.ToStringOnSeparateLines();
                label.fontSize = 30;
                label.alignment = TextAlignmentOptions.Center;
                label.color = new Color(0.04f, 0.06f, 0.08f);
                label.rectTransform.sizeDelta = new Vector2(12, 12);
                label.GetComponent<MeshRenderer>().shadowCastingMode = ShadowCastingMode.Off;
            }
        }
        public static void SetLabelsVisible(HexGrid grid, bool visible)
        {
            foreach (TextMeshPro label in grid.GetComponentsInChildren<TextMeshPro>(true)) label.gameObject.SetActive(visible);
        }
        public static void SetDemoColors(HexGrid grid)
        {
            Color[] colors = HexMapEditor.Palette;
            for (int row = 0; row < grid.Height; row++)
            {
                for (int column = 0; column < grid.Width; column++)
                    grid.Cells[column + row * grid.Width].Color = colors[(column / 2 + row / 2) % colors.Length];
            }
            grid.Refresh();
        }
        public static void ShowMeshEdges(HexGrid grid)
        {
            Mesh mesh = grid.Mesh;
            Vector3[] positions = mesh.vertices;
            int[] indices = mesh.triangles;
            Material material = grid.GetComponent<MeshRenderer>().sharedMaterial;
            for (int triangle = 0; triangle < indices.Length; triangle += 3)
            {
                var edgeObject = new GameObject("Triangle " + triangle / 3, typeof(LineRenderer));
                edgeObject.transform.SetParent(grid.transform, false);
                LineRenderer line = edgeObject.GetComponent<LineRenderer>();
                line.sharedMaterial = material;
                line.useWorldSpace = false;
                line.loop = true;
                line.positionCount = 3;
                line.widthMultiplier = 0.12f;
                line.startColor = line.endColor = new Color(0.025f, 0.035f, 0.045f);
                line.shadowCastingMode = ShadowCastingMode.Off;
                line.receiveShadows = false;
                for (int corner = 0; corner < 3; corner++) line.SetPosition(corner, positions[indices[triangle + corner]] + Vector3.up * 0.08f);
            }
        }
    }
}
