using TMPro;
using UnityEngine;
using UnityEngine.Rendering;
namespace CSharpLearn.HexMap.TerrainTextures
{
    public sealed class HexMapScene : MonoBehaviour
    {
        [SerializeField] Material cellMaterial;
        [SerializeField] Material riverMaterial;
        [SerializeField] Material roadMaterial;
        [SerializeField] Material waterMaterial, waterShoreMaterial, estuaryMaterial;
        [SerializeField] Texture2D noiseTexture;
        [SerializeField] HexFeatureCatalog featureCatalog;
        [SerializeField] Material wallMaterial;
        [SerializeField] int seed = 1234;
        [SerializeField, Min(1)] int chunkCountX = 4, chunkCountZ = 3;
        public HexGrid Grid { get; private set; }
        void Start()
        {
            Grid = Build(chunkCountX, chunkCountZ, true, true, cellMaterial, noiseTexture, riverMaterial, roadMaterial, waterMaterial, waterShoreMaterial, estuaryMaterial, seed, featureCatalog, wallMaterial);
            Grid.transform.SetParent(transform, false);
        }
        public static HexGrid Build(int chunkCountX = 4, int chunkCountZ = 3, bool labels = true, bool controls = true, Material material = null, Texture2D noiseTexture = null, Material riverMaterial = null, Material roadMaterial = null, Material waterMaterial = null, Material waterShoreMaterial = null, Material estuaryMaterial = null, int seed = 1234, HexFeatureCatalog featureCatalog = null, Material wallMaterial = null)
        {
            var root = new GameObject("Hex Grid");
            HexGrid grid = root.AddComponent<HexGrid>();
            grid.Initialize(chunkCountX, chunkCountZ, material, noiseTexture, riverMaterial, roadMaterial, waterMaterial, waterShoreMaterial, estuaryMaterial, seed, featureCatalog, wallMaterial);
            var rigObject = new GameObject("Hex Map Camera");
            rigObject.transform.SetParent(root.transform, false);
            HexMapCamera rig = rigObject.AddComponent<HexMapCamera>();
            rig.Initialize(grid);
            Camera camera = rig.Camera;
            var lightObject = new GameObject("Hex Light", typeof(Light));
            lightObject.transform.SetParent(root.transform, false);
            Light light = lightObject.GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1;
            light.shadows = LightShadows.None;
            lightObject.transform.rotation = Quaternion.Euler(65, -25, 0);
            grid.HasLabels = labels;
            if (labels) CreateLabels(grid);
            SetLabelsVisible(grid, false);
            if (controls)
            {
                HexMapEditor editor = root.AddComponent<HexMapEditor>();
                editor.Grid = grid;
                editor.InputCamera = camera;
                editor.BuildControls();
            }
            return grid;
        }
        public static void CreateLabels(HexGrid grid)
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
            for (int row = 0; row < grid.Height; row++)
            {
                for (int column = 0; column < grid.Width; column++)
                    grid.Cells[column + row * grid.Width].TerrainTypeIndex = (column / 2 + row / 2) % HexGrid.Palette.Count;
            }
            grid.Refresh();
        }
        public static void ShowMeshEdges(HexGrid grid)
        {
            foreach (HexGridChunk chunk in grid.Chunks)
            {
                Mesh mesh = chunk.Mesh;
                Vector3[] positions = mesh.vertices;
                int[] indices = mesh.triangles;
                Material material = chunk.Terrain.GetComponent<MeshRenderer>().sharedMaterial;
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
}
