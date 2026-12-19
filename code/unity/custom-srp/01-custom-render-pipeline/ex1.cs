const int Default = 0, IgnoreRaycast = 2, Last = 31;
CullingCamera camera = new CullingCamera(0.5f, 40, 1 << Default);
Vector3 front = new Vector3(0, 0, 5);

Console.WriteLine("[視野]");
Show("正面", camera, front, Default);
Show("後ろ", camera, new Vector3(0, 0, -5), Default);
Show("手前の境目", camera, new Vector3(0, 0, 0.5f), Default);
Show("手前すぎる", camera, new Vector3(0, 0, 0.25f), Default);
Show("奥の境目", camera, new Vector3(0, 0, 40), Default);
Show("奥すぎる", camera, new Vector3(0, 0, 40.5f), Default);
Show("右の境目", camera, new Vector3(4, 0, 4), Default);
Show("右の外", camera, new Vector3(4.25f, 0, 4), Default);
Show("左の外", camera, new Vector3(-4.25f, 0, 4), Default);
Show("上の境目", camera, new Vector3(0, 2, 4), Default);
Show("上の外", camera, new Vector3(0, 2.25f, 4), Default);
Show("下の外", camera, new Vector3(0, -2.25f, 4), Default);
Show("近くの右", camera, new Vector3(3, 0, 2), Default);
Show("遠くの右上", camera, new Vector3(6, 3, 8), Default);

Console.WriteLine("[Culling Mask]");
Show("Ignore", camera, front, IgnoreRaycast);
Show("後ろのIgnore", camera, new Vector3(0, 0, -5), IgnoreRaycast);
CullingCamera two = camera with { CullingMask = 1 << Default | 1 << 8 };
Show("2枚で8番", two, front, 8);
Show("2枚で2番", two, front, IgnoreRaycast);
Show("31番だけ", camera with { CullingMask = 1 << Last }, front, Last);
Show("選択なし", camera with { CullingMask = 0 }, front, Default);

static void Show(string name, CullingCamera camera, Vector3 position, int layer)
{
    string view = camera.IsInView(position) ? "内" : "外";
    string mask = camera.IsSelected(layer) ? "選" : "−";
    string result = camera.IsCandidate(position, layer) ? "候補" : "外す";
    Console.WriteLine($"{name} {view}{mask} {result}");
}

// カメラの設定。CullingMask は、選んだレイヤーの番号のビットが 1
record CullingCamera(float Near, float Far, int CullingMask)
{
    // 奥へ 1 進むごとに、左右と上下へ広がる長さ
    const float WidthPerDepth = 1, HeightPerDepth = 0.5f;

    // position は、カメラから見て 右が X、上が Y、奥が Z
    public bool IsInView(Vector3 position)
    {
        return position.Z >= Near && position.Z <= Far
            && MathF.Abs(position.X) <= position.Z * WidthPerDepth
            && MathF.Abs(position.Y) <= position.Z * HeightPerDepth;
    }

    public bool IsSelected(int layer)
    {
        return (CullingMask & (1 << layer)) != 0;
    }

    public bool IsCandidate(Vector3 position, int layer)
    {
        return IsInView(position) && IsSelected(layer);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z);
