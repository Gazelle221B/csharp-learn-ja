foreach (int resolution in new[] { 10, 100, 200 })
{
    // TODO: 1 方向に必要なグループ数を、端数を切り上げて求める
    int groups = 0;

    int threads = groups * 8;
    Console.WriteLine(
        $"解像度 {resolution}: {groups} グループで {threads} スレッド");
}
