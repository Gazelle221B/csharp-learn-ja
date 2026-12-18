// 中心 (1, 1)・半径 0.6 の円で、高さ 1.2 にある横の辺を塗り直す
VoxelStencilCircle brush = new VoxelStencilCircle(true, 1f, 1f, 0.6f);
VoxelStencilCircle eraser = new VoxelStencilCircle(false, 1f, 1f, 0.6f);
const float none = float.MinValue;

Show("右の端", brush, 1f, true, false, none);
Show("左の端", brush, 0f, false, true, none);
Show("内側の古い交点", brush, 1f, true, false, 1.3f);
Show("外側の古い交点", brush, 1f, true, false, 1.8f);
Show("左で内側の古い交点", brush, 0f, false, true, 0.7f);
Show("左で外側の古い交点", brush, 0f, false, true, 0.2f);
Show("左の端が辺より左", brush, 1f, false, true, 1.3f);
Show("左の端が辺より右", brush, -1f, false, true, none);
Show("消しゴムの右の端", eraser, 1f, false, true, none);
Show("両端とも塗り", brush, 1f, true, true, 1.3f);

static void Show(string title, VoxelStencilCircle stencil, float left,
    bool leftState, bool rightState, float oldEdge)
{
    // 辺の長さは 1。交点は左のボクセルが覚える
    Voxel xMin = new Voxel(left, 1.2f, leftState) { xEdge = oldEdge };
    Voxel xMax = new Voxel(left + 1f, 1.2f, rightState);
    stencil.SetHorizontalCrossing(xMin, xMax);
    Console.WriteLine($"[{title}]");
    Console.WriteLine(xMin.xEdge == none
        ? "交点なし"
        : FormattableString.Invariant($"X = {xMin.xEdge:F3}"));
}

class VoxelStencilCircle
{
    readonly bool fillType;
    readonly float centerX, centerY, sqrRadius;

    public VoxelStencilCircle(bool fillType, float x, float y, float radius)
    {
        this.fillType = fillType;
        centerX = x;
        centerY = y;
        sqrRadius = radius * radius;
    }

    public void SetHorizontalCrossing(Voxel xMin, Voxel xMax)
    {
        if (xMin.state == xMax.state) xMin.xEdge = float.MinValue;
        else FindHorizontalCrossing(xMin, xMax);
    }

    void FindHorizontalCrossing(Voxel xMin, Voxel xMax)
    {
        float dy = xMin.y - centerY;
        if (dy * dy > sqrRadius) return;
        float dx = MathF.Sqrt(sqrRadius - dy * dy);
        if (xMin.state == fillType)
        {
            float x = centerX + dx;
            if (x < xMin.x || x > xMax.x) return;
            if (xMin.xEdge == float.MinValue || xMin.xEdge < x) xMin.xEdge = x;
        }
        else
        {
            float x = centerX - dx;
            if (x < xMin.x || x > xMax.x) return;
            if (xMin.xEdge == float.MinValue || xMin.xEdge > x) xMin.xEdge = x;
        }
    }
}

class Voxel
{
    public readonly float x, y;
    public readonly bool state;
    public float xEdge;

    public Voxel(float x, float y, bool state)
    {
        this.x = x;
        this.y = y;
        this.state = state;
    }
}
