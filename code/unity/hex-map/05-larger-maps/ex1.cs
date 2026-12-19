const int Width = 20, Height = 15;

HexGridChunk[] chunks = new HexGridChunk[HexMetrics.ChunkCountX * 3];
for (int i = 0; i < chunks.Length; i++) chunks[i] = new HexGridChunk();

HexCell[] cells = new HexCell[Width * Height];
for (int i = 0; i < cells.Length; i++)
{
    cells[i] = new HexCell { Column = i % Width, Row = i / Width };
    AddCellToChunk(cells[i]);
}

Edit(6, 7);
Edit(12, 8);
Edit(5, 5);
Edit(4, 4);
Edit(9, 10);
Edit(19, 14);
Edit(0, 0);

void AddCellToChunk(HexCell cell)
{
    int chunkX = cell.Column / HexMetrics.ChunkSizeX;
    int chunkZ = cell.Row / HexMetrics.ChunkSizeZ;
    int chunkIndex = chunkX + chunkZ * HexMetrics.ChunkCountX;
    int localX = cell.Column - chunkX * HexMetrics.ChunkSizeX;
    int localZ = cell.Row - chunkZ * HexMetrics.ChunkSizeZ;
    cell.LocalIndex = localX + localZ * HexMetrics.ChunkSizeX;
    cell.ChunkIndex = chunkIndex;
    cell.Chunk = chunks[chunkIndex];
}

void Edit(int column, int row)
{
    HexCell cell = cells[column + row * Width];
    foreach (HexGridChunk chunk in chunks) chunk.Reset();
    RefreshCell(cell);

    Print($"[列 {column} 行 {row}]");
    Print($"組 {cell.ChunkIndex} 中の番号 {cell.LocalIndex}");
    string requests = "";
    string names = "";
    for (int i = 0; i < chunks.Length; i++)
    {
        if (!chunks[i].Enabled) continue;
        names += " " + i;
        requests += " " + chunks[i].Requests;
    }
    Print($"作り直す組{names}");
    Print($"受けた依頼{requests}");
}

// 自分の組と、別の組にいる隣へ、作り直しを依頼する
void RefreshCell(HexCell cell)
{
    cell.Chunk.Refresh();
    for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
    {
        HexCell neighbor = GetNeighbor(cell, d);
        if (neighbor != null && neighbor.Chunk != cell.Chunk)
            neighbor.Chunk.Refresh();
    }
}

// その方角の隣を返す。地図の外なら null
HexCell GetNeighbor(HexCell cell, HexDirection direction)
{
    int column = cell.Column, row = cell.Row, shift = row % 2;
    switch (direction)
    {
        case HexDirection.NE: column += shift; row++; break;
        case HexDirection.E: column++; break;
        case HexDirection.SE: column += shift; row--; break;
        case HexDirection.SW: column += shift - 1; row--; break;
        case HexDirection.W: column--; break;
        default: column += shift - 1; row++; break;
    }
    if (column < 0 || column >= Width || row < 0 || row >= Height)
        return null;
    return cells[column + row * Width];
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class HexMetrics
{
    public const int ChunkSizeX = 5, ChunkSizeZ = 5;
    public const int ChunkCountX = 4;
}

enum HexDirection { NE, E, SE, SW, W, NW }

class HexCell
{
    public int Column, Row, ChunkIndex, LocalIndex;
    public HexGridChunk Chunk;
}

class HexGridChunk
{
    public bool Enabled;
    public int Requests;

    public void Refresh()
    {
        Enabled = true;
        Requests++;
    }

    public void Reset()
    {
        Enabled = false;
        Requests = 0;
    }
}
