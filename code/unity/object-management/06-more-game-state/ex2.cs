Game game = new Game();
game.BeginNewGame();
game.Play(3, 4f, 0.25f, 1.5f, 0.75f);
byte[] file = game.SaveGame();
game.Show("保存した時");
Console.WriteLine($"続きの形:{game.NextShapes()}");

Load("読み直す", file);
game.reseedOnLoad = true;
Load("乱数だけ振り直す", file);
game.reseedOnLoad = false;

Load("2 版を読む", WriteFile(-2, 1, 4, 60));
game.Play(2, 6f, 0.5f, 3f, 0.125f);
Load("1 版を読む", WriteFile(-1, 1, 51));
game.Play(2, 6f, 0.5f, 3f, 0.125f);
Load("0 版を読む", WriteFile(2, 70, 80));
game.Play(2, 6f, 0.5f, 3f, 0.125f);
Load("空の 3 版を読む", WriteFile(
    -3, 0, 5, 4f, 0.25f, 1.5f, 0.75f, 3));
game.Play(2, 6f, 0.5f, 3f, 0.125f);
Load("ないレベルを読む", WriteFile(
    -3, 0, 23, 4f, 0.25f, 1.5f, 0.75f, 9));

// 乱数の状態も毎回変える。先に戻してしまうと、必ず違いが出る
Console.WriteLine("[読めない保存]");
Reject("ないレベル", WriteFile(-3, 0, 17, 4f, 0.25f, 1.5f, 0.75f, 9));
Reject("未来の版", WriteFile(-4, 1, 42, 4f, 0.25f, 1.5f, 0.75f, 3, 9));
Reject("負の個数", WriteFile(-3, -1, 58, 4f, 0.25f, 1.5f, 0.75f, 3));
Reject("途中まで", WriteFile(-3, 1, 64, 4f, 0.25f));
Reject("形が不足", WriteFile(-3, 2, 71, 4f, 0.25f, 1.5f, 0.75f, 3, 9));
Reject("無効な小数", WriteFile(-3, 1, 86, 4f, float.NaN, 1.5f, 0.75f, 3, 9));
Reject("無限大", WriteFile(
    -3, 1, 93, float.PositiveInfinity, 0.25f, 1.5f, 0.75f, 3, 9));

void Load(string title, byte[] data)
{
    bool loaded = game.LoadGame(data);
    game.Show(title);
    if (loaded) Console.WriteLine($"続きの形:{game.NextShapes()}");
    else Console.WriteLine("断ったので今のまま");
}

// 読む前と後で保存し直し、中身が同じなら、今のゲームは変わっていない
void Reject(string title, byte[] data)
{
    byte[] before = game.SaveGame();
    string result = game.LoadGame(data) ? "読めた" : "断る";
    bool same = before.SequenceEqual(game.SaveGame());
    Console.WriteLine($"{title}: {result}、{(same ? "変化なし" : "変わった")}");
}

// 整数と小数を、並べた順番でバイトの並びにする
static byte[] WriteFile(params object[] values)
{
    MemoryStream stream = new MemoryStream();
    BinaryWriter writer = new BinaryWriter(stream);
    foreach (object value in values)
    {
        if (value is int number) writer.Write(number);
        else if (value is float real) writer.Write(real);
    }
    return stream.ToArray();
}

class Game
{
    const int SaveVersion = 3;
    public bool reseedOnLoad;

    readonly List<int> shapes = new List<int>();
    Random.State mainRandomState = new Random.State { value = 5 };
    float creationSpeed, creationProgress;
    float destructionSpeed, destructionProgress;
    int levelIndex = 1;

    public void BeginNewGame()
    {
        // 全体用の乱数から種を一つ取り、新しいゲームの乱数を始める
        Random.state = mainRandomState;
        int seed = Random.Next();
        mainRandomState = Random.state;
        Random.InitState(seed);

        creationSpeed = 0f;
        creationProgress = 0f;
        destructionSpeed = 0f;
        destructionProgress = 0f;
        shapes.Clear();
    }

    public byte[] SaveGame()
    {
        MemoryStream stream = new MemoryStream();
        BinaryWriter writer = new BinaryWriter(stream);
        writer.Write(-SaveVersion);
        writer.Write(shapes.Count);
        writer.Write(Random.state.value);
        writer.Write(creationSpeed);
        writer.Write(creationProgress);
        writer.Write(destructionSpeed);
        writer.Write(destructionProgress);
        writer.Write(levelIndex);
        foreach (int shape in shapes) writer.Write(shape);
        return stream.ToArray();
    }

    public bool LoadGame(byte[] file)
    {
        int version, index;
        Random.State savedRandom = default;
        float savedCreationSpeed = 0f, savedCreationProgress = 0f;
        float savedDestructionSpeed = 0f, savedDestructionProgress = 0f;
        List<int> savedShapes = new List<int>();
        try
        {
            GameDataReader reader = new GameDataReader(file);
            int header = reader.ReadInt();
            if (header < -SaveVersion)
                throw new InvalidDataException("新しすぎる版です。");
            version = header < 0 ? -header : 0;
            int count = version == 0 ? header : reader.ReadInt();
            if (count < 0) throw new InvalidDataException("個数が不正です。");

            if (version >= 3)
            {
                savedRandom.value = reader.ReadInt();
                savedCreationSpeed = reader.ReadFloat();
                savedCreationProgress = reader.ReadFloat();
                savedDestructionSpeed = reader.ReadFloat();
                savedDestructionProgress = reader.ReadFloat();
            }

            index = version < 2 ? 1 : reader.ReadInt();
            if (index < 1 || index > 4)
                throw new InvalidDataException("レベルがありません。");
            for (int i = 0; i < count; i++) savedShapes.Add(reader.ReadInt());
        }
        catch (Exception error)
            when (error is IOException || error is InvalidDataException)
        {
            // まだ何も変えていないので、今のゲームをそのまま続けられる
            return false;
        }

        // 新しいゲームの準備で消えないように、その後で戻す
        BeginNewGame();
        if (version >= 3)
        {
            if (!reseedOnLoad) Random.state = savedRandom;
            creationSpeed = savedCreationSpeed;
            creationProgress = savedCreationProgress;
            destructionSpeed = savedDestructionSpeed;
            destructionProgress = savedDestructionProgress;
        }
        levelIndex = index;
        shapes.AddRange(savedShapes);
        return true;
    }

    // 遊んで、形・速さ・進み具合・レベルが変わったことにする
    public void Play(int level, float creation, float creationPart,
        float destruction, float destructionPart)
    {
        shapes.Add(Random.Next());
        shapes.Add(Random.Next());
        levelIndex = level;
        creationSpeed = creation;
        creationProgress = creationPart;
        destructionSpeed = destruction;
        destructionProgress = destructionPart;
    }

    public string NextShapes() =>
        $" {Random.Next()} {Random.Next()} {Random.Next()}";

    public void Show(string title)
    {
        Console.WriteLine($"[{title}]");
        string list = shapes.Count == 0 ? "なし" : string.Join(" ", shapes);
        Console.WriteLine($"レベル {levelIndex}、形 {list}");
        Console.WriteLine(Format("生成", creationSpeed, creationProgress));
        Console.WriteLine(
            Format("回収", destructionSpeed, destructionProgress));
    }

    static string Format(string name, float speed, float progress) =>
        FormattableString.Invariant(
        $"{name} {NormalizeZero(speed):F2} 途中 {NormalizeZero(progress):F3}");

    // 0 に負の符号が付いても、同じ 0 として表示する
    static float NormalizeZero(float value) => value == 0f ? 0f : value;
}

class GameDataReader
{
    readonly BinaryReader reader;

    public GameDataReader(byte[] file) =>
        reader = new BinaryReader(new MemoryStream(file));

    public int ReadInt() => reader.ReadInt32();

    public float ReadFloat()
    {
        float value = reader.ReadSingle();
        if (!float.IsFinite(value))
            throw new InvalidDataException("無効な小数があります。");
        return value;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
static class Random
{
    public struct State
    {
        public int value;
    }

    public static State state;

    // 種をそのまま使わず、始まりの状態へ混ぜて直す
    public static void InitState(int seed) =>
        state.value = (seed * 7 + 3) % 101;

    // 今の状態から、次の数を決める
    public static int Next()
    {
        state.value = (state.value * 37 + 11) % 101;
        return state.value;
    }
}
