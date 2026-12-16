// Scene List に登録した順番です。先頭が 0 番になります。
string[] buildScenes =
{
    "Assets/Scenes/Main Scene.unity",
    "Assets/Day/Level 2.unity",
    "Assets/Day/Level 1.unity",
    "Assets/Night/Level 2.unity",
    "Assets/Menu/Title.unity",
    "Assets/Menu/Ending.unity",
};

// Game の Level Scenes です。先頭がレベル 1 になります。
string[] levelScenes =
{
    "Level 1", "", "Level 9", "Assets/Night/Level 2.unity",
};

foreach (int level in new[] { 1, 2, 3, 4, 5, 6, 0, -1 })
    Console.WriteLine(FormattableString.Invariant(
        $"レベル {level}: 番号 {FindBuildIndex(level)}"));

int FindBuildIndex(int level)
{
    // レベルは 1 から、配列は 0 から数える
    if (level < 1 || level > levelScenes.Length) return -1;
    string entry = levelScenes[level - 1];

    if (string.IsNullOrEmpty(entry)) return -1;
    for (int i = 0; i < buildScenes.Length; i++)
    {
        string path = buildScenes[i];
        if (entry == path || entry == Path.GetFileNameWithoutExtension(path))
            return i;
    }
    return -1;
}
