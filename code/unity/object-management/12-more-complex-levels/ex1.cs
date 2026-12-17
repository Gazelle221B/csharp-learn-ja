// 最後の数は、次に読む番号です。読む場所が合うと正しく出ます。
Load(7, 0.75f, 1);
Load(7, 0f, 2);
Load(7, 0.9375f, 3);
Load(7, 1f, 4);
Load(7, 1.5f, 5);
Load(7, -0.25f, 6);
Load(6, 7);
Load(3, 8);
Load(8, 0.5f, 9);
Load(7, 0.9921875f, 10);
Load(7, float.NaN, 11);

static void Load(int version, params object[] values)
{
    GameDataReader reader = new GameDataReader(WriteFile(values), version);
    // 読む前の進み具合が残っていることにする
    SpawnZone zone = new SpawnZone { spawnProgress = 0.625f };
    try
    {
        zone.LoadSpawnProgress(reader);
        Console.WriteLine(FormattableString.Invariant(
            $"{version} 版: {NormalizeZero(zone.spawnProgress):F4}、")
            + $"次は {reader.ReadInt()}");
    }
    catch (InvalidDataException)
    {
        Console.WriteLine($"{version} 版: 断った");
    }
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

// 渡した順番で、バイトの並びにする
static byte[] WriteFile(object[] values)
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

class SpawnZone
{
    public float spawnProgress;

    public void LoadSpawnProgress(GameDataReader reader)
    {
        spawnProgress = reader.Version >= 7 ? reader.ReadFloat() : 0f;
        // 1 になる前に形を出すので、正しい保存に 1 以上は残らない
        bool invalid = spawnProgress < 0f || spawnProgress >= 1f;
        if (invalid) throw new InvalidDataException();
    }
}

class GameDataReader
{
    readonly BinaryReader reader;

    public int Version { get; }

    public GameDataReader(byte[] file, int version)
    {
        reader = new BinaryReader(new MemoryStream(file));
        Version = version;
    }

    public int ReadInt() => reader.ReadInt32();

    public float ReadFloat()
    {
        float value = reader.ReadSingle();
        if (!float.IsFinite(value)) throw new InvalidDataException();
        return value;
    }
}
