using System;
using System.Collections.Generic;
using UnityEngine;
namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexCellShaderData : MonoBehaviour
    {
        public Texture2D Texture { get; private set; }
        public Texture2D GridCoordinates { get; private set; }
        Color32[] data;
        readonly List<HexCell> transitioningCells = new();
        bool immediateMode, needsVisibilityReset;
        public int TransitioningCellCount => transitioningCells.Count;
        public bool ImmediateMode
        {
            get => immediateMode;
            set
            {
                immediateMode = value;
                if (!value) return;
                foreach (HexCell cell in transitioningCells) WriteVisibility(cell);
                transitioningCells.Clear();
                enabled = true;
            }
        }
        public void ViewElevationChanged()
        {
            needsVisibilityReset = true;
            enabled = true;
        }
        void ResetVisibilityIfNeeded()
        {
            if (!needsVisibilityReset) return;
            needsVisibilityReset = false;
            GetComponent<HexGrid>().ResetVisibility();
        }
        public void Initialize(int width, int height)
        {
            if (Texture != null) Destroy(Texture);
            Texture = new Texture2D(width, height, TextureFormat.RGBA32, false, true)
            {
                name = "Hex cell visibility and terrain",
                filterMode = FilterMode.Point,
                wrapModeU = GetComponent<HexGrid>().Wrapping ? TextureWrapMode.Repeat : TextureWrapMode.Clamp,
                wrapModeV = TextureWrapMode.Clamp
            };
            data = new Color32[width * height];
            transitioningCells.Clear();
            needsVisibilityReset = false;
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
            if (ImmediateMode) WriteVisibility(cell);
            else if (data[cell.Index].b != 255)
            {
                data[cell.Index].b = 255;
                transitioningCells.Add(cell);
            }
            enabled = true;
        }
        void WriteVisibility(HexCell cell)
        {
            data[cell.Index].r = cell.IsVisible ? (byte)255 : (byte)0;
            data[cell.Index].g = cell.IsExplored ? (byte)255 : (byte)0;
            data[cell.Index].b = 0;
        }
        public void AdvanceTransitions(float seconds)
        {
            if (!float.IsFinite(seconds) || seconds < 0f)
                throw new ArgumentOutOfRangeException(nameof(seconds));
            ResetVisibilityIfNeeded();
            int delta = seconds >= 1f ? 255 : Mathf.Max(1, (int)(seconds * 255f));
            for (int i = 0; i < transitioningCells.Count; i++)
            {
                HexCell cell = transitioningCells[i];
                int index = cell.Index;
                Color32 value = data[index];
                int redTarget = cell.IsVisible ? 255 : 0;
                int greenTarget = cell.IsExplored ? 255 : 0;
                value.r = (byte)Mathf.MoveTowards(value.r, redTarget, delta);
                value.g = (byte)Mathf.MoveTowards(value.g, greenTarget, delta);
                if (value.r == redTarget && value.g == greenTarget)
                {
                    value.b = 0;
                    transitioningCells[i--] = transitioningCells[^1];
                    transitioningCells.RemoveAt(transitioningCells.Count - 1);
                }
                data[index] = value;
            }
            enabled = true;
        }
        public void Flush()
        {
            ResetVisibilityIfNeeded();
            if (!enabled || Texture == null) return;
            Texture.SetPixels32(data);
            Texture.Apply(false, false);
            enabled = transitioningCells.Count > 0;
        }
        void LateUpdate()
        {
            AdvanceTransitions(Time.deltaTime);
            Flush();
        }
        void OnDestroy()
        {
            if (Texture != null) Destroy(Texture);
            if (GridCoordinates != null) Destroy(GridCoordinates);
        }
    }
}
