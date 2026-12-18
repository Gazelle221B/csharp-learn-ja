// 下の行から順に、左から読む。3 列目は右隣のチャンクのダミー
VoxelGrid grid = new VoxelGrid(2, ["110", "110", "011"]);
grid.Triangulate();

Console.WriteLine($"下のキャッシュの長さ {grid.CacheMinLength}");
Console.WriteLine($"上のキャッシュの長さ {grid.CacheMaxLength}");
for (int i = 0; i < grid.vertices.Count; i++)
    Console.WriteLine($"{i}: {grid.vertices[i]}");
for (int i = 0; i < grid.triangles.Count; i += 3)
    Console.WriteLine($"三角形 {grid.triangles[i]}"
        + $" {grid.triangles[i + 1]} {grid.triangles[i + 2]}");
Console.WriteLine($"頂点 {grid.vertices.Count}");
Console.WriteLine($"重なり {grid.vertices.Count - grid.CountPlaces()}");

class VoxelGrid
{
    readonly int resolution;
    readonly string[] rows;
    public readonly List<string> vertices = [];
    public readonly List<int> triangles = [];
    int[] rowCacheMin, rowCacheMax;
    int edgeCacheMin, edgeCacheMax;

    public int CacheMinLength => rowCacheMin.Length;
    public int CacheMaxLength => rowCacheMax.Length;

    public VoxelGrid(int resolution, string[] rows)
    {
        this.resolution = resolution;
        this.rows = rows;
        // 角は resolution + 1 個、その間の辺は resolution 本
        // TODO: 仮の 99 を、角と辺の番号がちょうど入る長さに直す
        rowCacheMin = new int[99];
        rowCacheMax = new int[99];
    }

    public void Triangulate()
    {
        CacheFirstCorner(0);
        for (int x = 0; x < resolution; x++) CacheNextEdgeAndCorner(x, 0);
        for (int y = 0; y < rows.Length - 1; y++)
        {
            // TODO: 前の行の上側を、この行の下側として使う

            CacheFirstCorner(y + 1);
            CacheNextMiddleEdge(0, y);
            for (int x = 0; x < resolution; x++)
            {
                CacheNextEdgeAndCorner(x, y + 1);
                CacheNextMiddleEdge(x + 1, y);
                TriangulateCell(x, y);
            }
        }
    }

    bool IsFilled(int x, int y) => rows[y][x] == '1';

    void CacheFirstCorner(int y)
    {
        if (IsFilled(0, y)) rowCacheMax[0] = AddVertex(0f, y);
    }

    // x 列目の角の右にある辺と、その次の角をしまう
    void CacheNextEdgeAndCorner(int x, int y)
    {
        int i = x * 2;
        // TODO: 両端が違えば辺の交点を、塗られていれば次の角をしまう

    }

    // x 列目の縦の辺をしまう
    void CacheNextMiddleEdge(int x, int y)
    {
        // TODO: さっきの右の辺を、左の辺として残す

        if (IsFilled(x, y) != IsFilled(x, y + 1))
            edgeCacheMax = AddVertex(x, y + 0.5f);
    }

    // 交点は、どれも辺の中点に置く
    int AddVertex(float x, float y)
    {
        vertices.Add(FormattableString.Invariant($"{x:F1} {y:F1}"));
        return vertices.Count - 1;
    }

    void TriangulateCell(int x, int y)
    {
        int i = x * 2;
        int a = rowCacheMin[i], b = rowCacheMin[i + 2];
        int c = rowCacheMax[i], d = rowCacheMax[i + 2];
        int bottom = rowCacheMin[i + 1], top = rowCacheMax[i + 1];
        int left = edgeCacheMin, right = edgeCacheMax;
        int cellType = 0;
        if (IsFilled(x, y)) cellType |= 1;
        if (IsFilled(x + 1, y)) cellType |= 2;
        if (IsFilled(x, y + 1)) cellType |= 4;
        if (IsFilled(x + 1, y + 1)) cellType |= 8;
        // この格子に出てくる番号だけを用意している
        if (cellType == 5) AddPolygon(a, c, top, bottom);
        if (cellType == 11) AddPolygon(b, a, left, top, d);
        if (cellType == 13) AddPolygon(c, d, right, bottom, a);
        if (cellType == 15) AddPolygon(a, c, d, b);
    }

    void AddPolygon(params int[] corners)
    {
        for (int i = 2; i < corners.Length; i++)
            triangles.AddRange([corners[0], corners[i - 1], corners[i]]);
    }

    public int CountPlaces() => vertices.Distinct().Count();
}
