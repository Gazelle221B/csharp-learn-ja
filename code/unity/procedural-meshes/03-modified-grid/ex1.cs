// 解像度、左から何枚目か、奥へ何枚目かの順です。
Show(4, 0, 0);
Show(4, 3, 2);
Show(2, 1, 1);

static void Show(int resolution, int x, int z)
{
    // 四角の右上の頂点番号
    int vi = (resolution + 1) * (z + 1) + x + 1;

    int leftTop = vi - 1;
    int rightBottom = vi - (resolution + 1);
    int leftBottom = rightBottom - 1;

    Console.WriteLine($"[解像度 {resolution} の ({x}, {z})]");
    Console.WriteLine($"{leftBottom} {leftTop} {rightBottom}");
    Console.WriteLine($"{rightBottom} {leftTop} {vi}");
}
