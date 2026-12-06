using System;
using UnityEngine;
namespace CSharpLearn.HexMap.Irregularity
{
    [RequireComponent(typeof(HexMesh))]
    public sealed class HexGrid : MonoBehaviour
    {
        public int Width { get; private set; }
        public int Height { get; private set; }
        public HexCell[] Cells { get; private set; }
        public Mesh Mesh => GetComponent<HexMesh>().Mesh;
        Material ownedMaterial;
        [SerializeField] Texture2D noiseTexture;
        public Texture2D NoiseTexture => noiseTexture;
        public void Initialize(int width = 6, int height = 6, Material material = null, Texture2D noiseTexture = null)
        {
            if (width < 1 || height < 1 || (long)width * height > 10000)
                throw new ArgumentOutOfRangeException(nameof(width), "Use 1 to 10000 cells.");
            if (Cells != null) throw new InvalidOperationException("The grid is already initialized.");
            this.noiseTexture = noiseTexture != null ? noiseTexture : Resources.Load<Texture2D>("HexMapIrregularityNoise");
            if (NoiseTexture == null || !NoiseTexture.isReadable)
                throw new InvalidOperationException("Assign a readable linear repeating noise texture.");
            HexMetrics.NoiseSource = NoiseTexture;
            Width = width;
            Height = height;
            Cells = new HexCell[width * height];
            if (material == null)
            {
                ownedMaterial = new Material(Shader.Find("CSharpLearn/HexMap/Irregularity/VertexColors"));
                material = ownedMaterial;
            }
            GetComponent<MeshRenderer>().sharedMaterial = material;
            for (int row = 0, index = 0; row < height; row++)
            {
                for (int column = 0; column < width; column++, index++)
                {
                    var cellObject = new GameObject($"Cell {column}, {row}");
                    cellObject.transform.SetParent(transform, false);
                    cellObject.transform.localPosition = HexMetrics.Position(column, row);
                    HexCell cell = Cells[index] = cellObject.AddComponent<HexCell>();
                    cell.Coordinates = HexCoordinates.FromOffsetCoordinates(column, row);
                    cell.Elevation = 0;
                    if (column > 0) cell.SetNeighbor(HexDirection.W, Cells[index - 1]);
                    if (row > 0)
                    {
                        if ((row & 1) == 0)
                        {
                            cell.SetNeighbor(HexDirection.SE, Cells[index - width]);
                            if (column > 0) cell.SetNeighbor(HexDirection.SW, Cells[index - width - 1]);
                        }
                        else
                        {
                            cell.SetNeighbor(HexDirection.SW, Cells[index - width]);
                            if (column < width - 1) cell.SetNeighbor(HexDirection.SE, Cells[index - width + 1]);
                        }
                    }
                }
            }
            Refresh();
        }
        public HexCell GetCell(Vector3 worldPosition)
        {
            HexCoordinates coordinates = HexCoordinates.FromPosition(transform.InverseTransformPoint(worldPosition));
            int row = coordinates.Z;
            int column = coordinates.X + row / 2;
            if (row < 0 || row >= Height || column < 0 || column >= Width) return null;
            return Cells[column + row * Width];
        }
        public bool ColorCell(Vector3 worldPosition, Color color)
        {
            HexCell cell = GetCell(worldPosition);
            if (cell == null) return false;
            cell.Color = color;
            Refresh();
            return true;
        }
        public void Refresh()
        {
            HexMetrics.NoiseSource = NoiseTexture;
            GetComponent<HexMesh>().Triangulate(Cells);
        }
        void OnEnable()
        {
            if (NoiseTexture != null) HexMetrics.NoiseSource = NoiseTexture;
        }
        void OnDestroy()
        {
            if (ownedMaterial != null) Destroy(ownedMaterial);
        }
    }
}
