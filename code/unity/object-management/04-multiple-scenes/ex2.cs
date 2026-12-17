using System.Collections;

Game game = new Game();

Console.WriteLine("[最初のレベル 1]");
game.SwitchLevel(1);
game.WaitForLoading();
game.AddShape("赤い球");

Console.WriteLine("[レベル 2 へ、途中で 1]");
game.SwitchLevel(2);
if (!game.SwitchLevel(1)) Console.WriteLine("切り替え中なので断る");
game.WaitForLoading();

Console.WriteLine("[レベル 1 の保存を読む]");
game.LoadGame(1, new[] { "赤い球", "青い箱" });
game.WaitForLoading();

Console.WriteLine("[同じ名前の形がある保存]");
game.LoadGame(1, new[] { "赤い球", "青い箱", "赤い球" });
game.WaitForLoading();

Console.WriteLine("[同じレベル 1 へ]");
game.SwitchLevel(1);
game.WaitForLoading();

Console.WriteLine("[開いてあるレベル 2 へ]");
SceneManager.OpenInEditor(1);
game.SwitchLevel(2);
game.WaitForLoading();

Console.WriteLine("[レベル 2 の保存を読む]");
game.LoadGame(2, new[] { "緑の柱", "赤い球", "青い箱" });
game.WaitForLoading();

Console.WriteLine("[ないレベル 3 へ]");
if (!game.SwitchLevel(3)) Console.WriteLine("切り替えを断る");
if (!game.LoadGame(3, new[] { "白い輪" })) Console.WriteLine("読み込みを断る");
game.WaitForLoading();

class Game
{
    int loadedLevelBuildIndex = -1;
    int currentLevel;
    readonly List<string> shapes = new List<string>();
    IEnumerator? coroutine;

    public bool IsLoading { get; private set; }

    public void AddShape(string shape) => shapes.Add(shape);

    public bool SwitchLevel(int level)
    {
        int index = FindBuildIndex(level);
        if (IsLoading || index < 0) return false;
        shapes.Clear();
        StartCoroutine(LoadLevel(level, index, null));
        return true;
    }

    public bool LoadGame(int level, string[] saved)
    {
        int index = FindBuildIndex(level);
        if (IsLoading || index < 0) return false;
        shapes.Clear();
        StartCoroutine(LoadLevel(level, index, saved));
        return true;
    }

    IEnumerator LoadLevel(int level, int index, string[]? saved)
    {
        IsLoading = true;
        try
        {
            if (SceneManager.IsLoaded(loadedLevelBuildIndex))
                yield return SceneManager.UnloadSceneAsync(
                    loadedLevelBuildIndex);

            if (!SceneManager.IsLoaded(index))
                yield return SceneManager.LoadSceneAsync(index);

            // 開き終わってから選ばないと、形を置く場所がまだない
            ActivateLevel(level, index);
            if (saved != null) RestoreShapes(saved);
        }
        finally
        {
            IsLoading = false;
        }
    }

    void ActivateLevel(int level, int index)
    {
        SceneManager.SetActiveScene(index);
        loadedLevelBuildIndex = index;
        currentLevel = level;
    }

    void RestoreShapes(string[] saved)
    {
        Console.WriteLine($"形を戻す: {saved.Length} 個");
        shapes.AddRange(saved);
    }

    // この演習では、レベル 1 が 2 番、レベル 2 が 1 番のシーンです。
    static int FindBuildIndex(int level) => level switch
    {
        1 => 2,
        2 => 1,
        _ => -1,
    };

    // Unity と同じく、最初に待つ所まではすぐに進む
    void StartCoroutine(IEnumerator routine)
    {
        coroutine = routine;
        MoveNext();
    }

    // 待っている仕事を終わらせて、コルーチンの続きへ進む
    public void WaitForLoading()
    {
        while (coroutine != null)
        {
            if (coroutine.Current is AsyncOperation operation)
                operation.Finish();
            MoveNext();
        }
        Console.WriteLine($"レベル {currentLevel}、形 {shapes.Count} 個、"
            + $"開 {SceneManager.LoadedScenes}");
        if (shapes.Count > 0)
            Console.WriteLine($"並び: {string.Join(" ", shapes)}");
    }

    void MoveNext()
    {
        if (coroutine != null && !coroutine.MoveNext()) coroutine = null;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
static class SceneManager
{
    static readonly List<int> loaded = new List<int> { 0 };

    public static string LoadedScenes => string.Join(" ", loaded);

    public static bool IsLoaded(int index) => loaded.Contains(index);

    public static void OpenInEditor(int index) => loaded.Add(index);

    public static AsyncOperation UnloadSceneAsync(int index)
    {
        return new AsyncOperation(() =>
        {
            loaded.Remove(index);
            Console.WriteLine($"閉じた: {index} 番");
        });
    }

    public static AsyncOperation LoadSceneAsync(int index)
    {
        return new AsyncOperation(() =>
        {
            loaded.Add(index);
            Console.WriteLine($"開いた: {index} 番");
        });
    }

    public static void SetActiveScene(int index) => Console.WriteLine(
        IsLoaded(index) ? $"選ぶ: {index} 番" : "まだ開いていない");
}

class AsyncOperation
{
    readonly Action finish;

    public AsyncOperation(Action finish) => this.finish = finish;

    public void Finish() => finish();
}
