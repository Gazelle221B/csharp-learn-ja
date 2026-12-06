using UnityEngine;
namespace CSharpLearn.HexMap.Exploration
{
    public sealed class HexCellShaderData : MonoBehaviour
    {
        public Texture2D Texture { get; private set; }
        public Texture2D GridCoordinates { get; private set; }
        Color32[] data;
        public void Initialize(int width, int height)
        {
            if (Texture != null) Destroy(Texture);
            Texture = new Texture2D(width, height, TextureFormat.RGBA32, false, true)
            {
                name = "Hex cell visibility and terrain",
                filterMode = FilterMode.Point,
                wrapMode = TextureWrapMode.Clamp
            };
            data = new Color32[width * height];
            // Every material belongs to this lesson's map, so maps cannot overwrite each other's data.
            HexGrid grid = GetComponent<HexGrid>();
            if (GridCoordinates == null)
            {
                const int size = 128;
                GridCoordinates = new Texture2D(size, size, TextureFormat.RGBAFloat, false, true)
                { name = "Hex 2x2 coordinate offsets", filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Repeat };
                var offsets = new Color[size * size];
                for (int z = 0; z < size; z++)
                    for (int x = 0; x < size; x++)
                    {
                        Vector3 position = new Vector3((x + 0.5f) / size * 4f * HexMetrics.InnerRadius, 0,
                            (z + 0.5f) / size * 3f * HexMetrics.OuterRadius);
                        HexCoordinates cell = HexCoordinates.FromPosition(position);
                        offsets[x + z * size] = new Color((cell.X + cell.Z / 2) * 0.5f, cell.Z * 0.5f, 0, 1);
                    }
                GridCoordinates.SetPixels(offsets);
                GridCoordinates.Apply(false, false);
            }
            grid.BindCellTexture(Texture);
            enabled = true;
        }
        public Color32 GetData(int index) => data[index];
        public Vector2 GetTexelCenter(int index) => new Vector2(
            (index % Texture.width + 0.5f) / Texture.width,
            (index / Texture.width + 0.5f) / Texture.height);
        public void RefreshTerrain(HexCell cell)
        {
            data[cell.Index].a = (byte)cell.TerrainTypeIndex;
            enabled = true;
        }
        public void RefreshVisibility(HexCell cell)
        {
            data[cell.Index].r = cell.IsVisible ? (byte)255 : (byte)0;
            data[cell.Index].g = cell.IsExplored ? (byte)255 : (byte)0;
            enabled = true;
        }
        public void Flush()
        {
            if (!enabled || Texture == null) return;
            Texture.SetPixels32(data);
            Texture.Apply(false, false);
            enabled = false;
        }
        void LateUpdate() => Flush();
        void OnDestroy()
        {
            if (Texture != null) Destroy(Texture);
            if (GridCoordinates != null) Destroy(GridCoordinates);
        }
    }
}
