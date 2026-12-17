Color red = new Color(1f, 0f, 0f);
Color green = new Color(0f, 1f, 0f);
Color blue = new Color(0f, 0f, 1f);
Vector3 velocity = new Vector3(1.5f, 0f, -2f);

// 最後の数は、次の形の番号です。読み終えた場所が合うと正しく出ます。
Load("同じ数の色", 5, 3, red, green, blue, velocity, 1);
Load("色が多い", 5, 5, blue, red, green, red, red, velocity, 2);
Load("色が足りない", 5, 1, green, velocity, 3);
Load("色がない", 5, 0, velocity, 4);
Load("4 版の一色", 4, blue, velocity, 5);
Load("1 版の一色", 1, red, 6);
Load("0 版は色なし", 0, 7);
Load("色の数が負", 5, -1, velocity, 8);
LoadParts(2, "部品が 2 個", 5, 3, red, green, blue, velocity, 9);
LoadParts(4, "6 版、部品が 4 個", 6, 3, red, green, blue, velocity, 10);

static void Load(string title, int version, params object[] values) =>
    LoadParts(3, title, version, values);

static void LoadParts(
    int partCount, string title, int version, params object[] values)
{
    // プールから借りた形に、前の色と速度が残っていることにする
    Shape shape = new Shape(partCount);
    shape.SetColor(new Color(1f, 1f, 0f));
    shape.Velocity = new Vector3(9f, 9f, 9f);

    GameDataReader reader = new GameDataReader(WriteFile(values), version);
    Console.WriteLine($"[{title}]");
    try
    {
        shape.Load(reader);
    }
    catch (InvalidDataException)
    {
        Console.WriteLine("断った");
        return;
    }
    Vector3 v = shape.Velocity;
    Console.WriteLine($"色{shape.ColorNames}");
    Console.WriteLine($"速度 {Format(v.x)}, {Format(v.y)}, {Format(v.z)}");
    Console.WriteLine($"次の形 {reader.ReadInt()} 番");
}

static string Format(float value) =>
    FormattableString.Invariant($"{NormalizeZero(value):F1}");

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
        else if (value is Color c) WriteThree(writer, c.r, c.g, c.b);
        else if (value is Vector3 v) WriteThree(writer, v.x, v.y, v.z);
    }
    return stream.ToArray();
}

static void WriteThree(BinaryWriter writer, float a, float b, float c)
{
    writer.Write(a);
    writer.Write(b);
    writer.Write(c);
}

class Shape
{
    // 部品の数だけ色を持つ
    readonly Color[] colors;

    public Vector3 Velocity { get; set; }

    public Shape(int partCount) => colors = new Color[partCount];

    public void SetColor(Color value, int index) => colors[index] = value;

    public void SetColor(Color value)
    {
        for (int i = 0; i < colors.Length; i++) SetColor(value, i);
    }

    public void Load(GameDataReader reader)
    {
        if (reader.Version >= 5) LoadColors(reader);
        else SetColor(reader.Version > 0 ? reader.ReadColor() : Color.white);
        Velocity = reader.Version >= 4 ? reader.ReadVector3() : default;
    }

    void LoadColors(GameDataReader reader)
    {
        int count = reader.ReadInt();
        if (count < 0) throw new InvalidDataException();

        int max = count <= colors.Length ? count : colors.Length;
        int i = 0;
        for (; i < max; i++) SetColor(reader.ReadColor(), i);
        // 余った色も読み進めないと、次の速度を読む場所がずれる
        for (; i < count; i++) reader.ReadColor();
        for (; i < colors.Length; i++) SetColor(Color.white, i);
    }

    public string ColorNames
    {
        get
        {
            string names = "";
            foreach (Color color in colors) names += " " + color.Name;
            return names;
        }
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

    public float ReadFloat() => reader.ReadSingle();

    public Color ReadColor() =>
        new Color(ReadFloat(), ReadFloat(), ReadFloat());

    public Vector3 ReadVector3() =>
        new Vector3(ReadFloat(), ReadFloat(), ReadFloat());
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Color
{
    public float r, g, b;

    public static Color white => new Color(1f, 1f, 1f);

    public Color(float r, float g, float b)
    {
        this.r = r;
        this.g = g;
        this.b = b;
    }

    // 表示用に、赤・緑・青の有無を色の名前へ直す
    public string Name => (r, g, b) switch
    {
        (1f, 0f, 0f) => "赤",
        (0f, 1f, 0f) => "緑",
        (0f, 0f, 1f) => "青",
        (1f, 1f, 0f) => "黄",
        (1f, 1f, 1f) => "白",
        _ => "他",
    };
}

struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
