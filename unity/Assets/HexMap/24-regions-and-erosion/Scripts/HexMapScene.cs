using UnityEngine;
using UnityEngine.Rendering;
namespace CSharpLearn.HexMap.RegionsAndErosion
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
        [SerializeField, Min(1)] int chunkCountX = 8, chunkCountZ = 6;
        public HexGrid Grid { get; private set; }
        void Start()
        {
            Grid = Build(chunkCountX, chunkCountZ, true, true, cellMaterial, noiseTexture, riverMaterial, roadMaterial, waterMaterial, waterShoreMaterial, estuaryMaterial, seed, featureCatalog, wallMaterial);
            Grid.transform.SetParent(transform, false);
            Grid.GetComponent<HexMapGenerator>().GenerateMap(Grid.Width, Grid.Height);
        }
        public static HexGrid Build(int chunkCountX = 8, int chunkCountZ = 6, bool labels = true, bool controls = true, Material material = null, Texture2D noiseTexture = null, Material riverMaterial = null, Material roadMaterial = null, Material waterMaterial = null, Material waterShoreMaterial = null, Material estuaryMaterial = null, int seed = 1234, HexFeatureCatalog featureCatalog = null, Material wallMaterial = null)
        {
            var root = new GameObject("Hex Grid");
            HexGrid grid = root.AddComponent<HexGrid>();
            grid.Initialize(chunkCountX, chunkCountZ, material, noiseTexture, riverMaterial, roadMaterial, waterMaterial, waterShoreMaterial, estuaryMaterial, seed, featureCatalog, wallMaterial);
            HexMapGenerator generator = root.AddComponent<HexMapGenerator>();
            generator.Grid = grid;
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
            HexSearchOverlay overlay = root.AddComponent<HexSearchOverlay>();
            overlay.Initialize(grid, camera, labels);
            grid.Search.Overlay = overlay;
            if (controls)
            {
                HexMapEditor editor = root.AddComponent<HexMapEditor>();
                editor.Grid = grid;
                editor.InputCamera = camera;
                editor.BuildControls();
            }
            return grid;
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
