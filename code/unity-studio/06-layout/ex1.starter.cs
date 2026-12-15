foreach (int screen in new[] { 640, 400 })
{
    Console.WriteLine($"画面の幅 {screen}");
    Show("戻る", screen, 0.0, 20, 80, 0.0);
    Show("題名", screen, 0.5, 0, 160, 0.5);
    Show("閉じる", screen, 1.0, -20, 80, 1.0);
}

void Show(string name, int screen, double anchor,
    int pos, int size, double pivot)
{
    // TODO: ピンの位置に pos を足し、左へはみ出す分を引く
    double left = pos;
    double right = left + size;
    Console.WriteLine($"  {name}: {left:0} から {right:0}");
}
