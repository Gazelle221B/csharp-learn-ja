Turn("右へ 1 回", true, 1);
Turn("左へ 1 回", false, 1);
Turn("右へ 3 回", true, 3);
Turn("左へ 6 回", false, 6);

static int RotateAnchor(int anchor, bool clockwise)
{
    // 左へ一つは、8 個の輪を右へ七つ進むのと同じ
    int step = clockwise ? 1 : 7;
    return (anchor + step) % 8;
}

static void Turn(string name, bool clockwise, int times)
{
    // 2 個ずつで橋 1 本。0-3、1-5、2-7、4-6 をつなぐ
    int[] anchors = { 0, 3, 1, 5, 2, 7, 4, 6 };
    for (int i = 0; i < anchors.Length; i++)
    {
        for (int t = 0; t < times; t++)
            anchors[i] = RotateAnchor(anchors[i], clockwise);
    }

    Console.WriteLine(name);
    string line = "";
    for (int i = 0; i < anchors.Length; i += 2)
        line += FormattableString.Invariant($"{anchors[i]}-{anchors[i + 1]} ");
    Console.WriteLine(line.TrimEnd());
}
