using UnityEngine;
namespace CSharpLearn.HexMap.LargerMaps
{
    [RequireComponent(typeof(HexMesh))]
    public sealed class HexGridChunk : MonoBehaviour
    {
        public HexCell[] Cells { get; private set; }
        public HexGrid Grid { get; private set; }
        public Mesh Mesh => GetComponent<HexMesh>().Mesh;
        public int RebuildCount { get; private set; }
        public void Initialize(HexGrid grid, Material material)
        {
            Grid = grid;
            Cells = new HexCell[HexMetrics.ChunkSizeX * HexMetrics.ChunkSizeZ];
            GetComponent<MeshRenderer>().sharedMaterial = material;
        }
        public void AddCell(int index, HexCell cell)
        {
            Cells[index] = cell;
            cell.Chunk = this;
            cell.transform.SetParent(transform, false);
        }
        public void Refresh() => enabled = true;
        public void Flush()
        {
            if (!enabled || Cells == null) return;
            HexMetrics.NoiseSource = Grid.NoiseTexture;
            GetComponent<HexMesh>().Triangulate(Cells);
            RebuildCount++;
            enabled = false;
        }
        void LateUpdate() => Flush();
    }
}
