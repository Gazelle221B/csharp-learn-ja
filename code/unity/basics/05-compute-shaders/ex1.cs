foreach (int resolution in new[] { 10, 100, 200 })
{
    // 8f で割って端数を残し、その端数のぶんも 1 グループと数える
    int groups = (int)MathF.Ceiling(resolution / 8f);

    int threads = groups * 8;
    Console.WriteLine(
        $"解像度 {resolution}: {groups} グループで {threads} スレッド");
}
