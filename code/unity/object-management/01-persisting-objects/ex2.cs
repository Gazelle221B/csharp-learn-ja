List<PersistableObject> shapes = new List<PersistableObject>();
shapes.Add(Create(new Vector3(1f, 2f, 3f), 0.5f));
shapes.Add(Create(new Vector3(-4f, 0f, 5f), 0.2f));
byte[] file = SaveGame(shapes);
ShowFirst(file);

shapes.Add(Create(new Vector3(9f, 9f, 9f), 1f));
Load("一つ足してから読む", file);
Load("もう一度読む", file);

shapes.Add(Create(new Vector3(6f, 7f, 8f), 0.9f));
byte[] broken = file.ToArray();
BitConverter.GetBytes(float.NaN).CopyTo(broken, broken.Length - 4);
Load("最後の数が壊れた保存", broken);
Load("途中で切れた保存", file[..^4]);
Load("余りのある保存", file.Concat(new byte[4]).ToArray());
byte[] empty = SaveGame(new List<PersistableObject>());
Load("余りのある空の保存", empty.Concat(new byte[4]).ToArray());
Load("空の保存", empty);
Load("空から読む", file);

static byte[] SaveGame(List<PersistableObject> shapes)
{
    MemoryStream stream = new MemoryStream();
    GameDataWriter writer = new GameDataWriter(new BinaryWriter(stream));
    writer.Write(shapes.Count);
    foreach (PersistableObject shape in shapes) shape.Save(writer);
    return stream.ToArray();
}

static bool LoadGame(byte[] file, List<PersistableObject> shapes)
{
    TransformData[] saved = Array.Empty<TransformData>();
    bool loaded = TryLoad(file, reader =>
    {
        int count = reader.ReadInt();
        reader.RequireRecords(count, TransformData.ByteSize);
        saved = new TransformData[count];
        for (int i = 0; i < count; i++) saved[i] = TransformData.Read(reader);
    });
    if (!loaded) return false;

    // 全件を読めてから片付けるので、失敗しても今の形が残る
    shapes.Clear();
    foreach (TransformData data in saved)
    {
        PersistableObject shape = new PersistableObject();
        data.ApplyTo(shape.transform);
        shapes.Add(shape);
    }
    return true;
}

// PersistentStorage の代わり。壊れた保存なら false を返す
static bool TryLoad(byte[] file, Action<GameDataReader> read)
{
    try
    {
        using BinaryReader reader = new BinaryReader(new MemoryStream(file));
        read(new GameDataReader(reader));
        return true;
    }
    catch (Exception error)
        when (error is IOException || error is InvalidDataException)
    {
        return false;
    }
}

static PersistableObject Create(Vector3 position, float scale)
{
    PersistableObject shape = new PersistableObject();
    shape.transform.localPosition = position;
    shape.transform.localRotation = new Quaternion(0.1f, 0.5f, -0.5f, 0.7f);
    shape.transform.localScale = new Vector3(scale, scale, scale);
    return shape;
}

// 一つ目の形が、どの順番で書かれたかを見る
static void ShowFirst(byte[] file)
{
    using BinaryReader reader = new BinaryReader(new MemoryStream(file));
    Console.WriteLine($"{file.Length} バイト、{reader.ReadInt32()} 個");
    foreach (int length in new[] { 3, 4, 3 })
    {
        string line = "";
        for (int i = 0; i < length; i++)
        {
            if (reader.BaseStream.Position >= file.Length) break;
            line += " " + Format(reader.ReadSingle());
        }
        Console.WriteLine(line.Trim());
    }
}

void Load(string title, byte[] data)
{
    bool loaded = LoadGame(data, shapes);
    Console.WriteLine(title);
    string line = loaded ? "読めた" : "断った";
    foreach (PersistableObject shape in shapes)
        line += " " + Format(shape.transform.localPosition.x);
    Console.WriteLine(line);
    // 向きや大きさも戻っていれば、保存し直した中身も同じになる
    if (loaded && !SaveGame(shapes).SequenceEqual(data))
        Console.WriteLine("保存し直すと違う");
}

static string Format(float value) =>
    FormattableString.Invariant($"{NormalizeZero(value):F1}");

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

class PersistableObject
{
    public readonly Transform transform = new Transform();

    public void Save(GameDataWriter writer)
    {
        writer.Write(transform.localPosition);
        writer.Write(transform.localRotation);
        writer.Write(transform.localScale);
    }
}

readonly struct TransformData
{
    public const int ByteSize = 10 * sizeof(float);

    readonly Vector3 position;
    readonly Quaternion rotation;
    readonly Vector3 scale;

    TransformData(Vector3 position, Quaternion rotation, Vector3 scale)
    {
        this.position = position;
        this.rotation = rotation;
        this.scale = scale;
    }

    public static TransformData Read(GameDataReader reader) =>
        new TransformData(reader.ReadVector3(), reader.ReadQuaternion(),
            reader.ReadVector3());

    public void ApplyTo(Transform target)
    {
        target.localPosition = position;
        target.localRotation = rotation;
        target.localScale = scale;
    }
}

class GameDataWriter
{
    readonly BinaryWriter writer;

    public GameDataWriter(BinaryWriter writer) => this.writer = writer;

    public void Write(int value) => writer.Write(value);
    public void Write(float value) => writer.Write(value);

    public void Write(Vector3 value)
    {
        Write(value.x);
        Write(value.y);
        Write(value.z);
    }

    public void Write(Quaternion value)
    {
        Write(value.x);
        Write(value.y);
        Write(value.z);
        Write(value.w);
    }
}

class GameDataReader
{
    readonly BinaryReader reader;

    public GameDataReader(BinaryReader reader) => this.reader = reader;

    public int ReadInt() => reader.ReadInt32();

    public float ReadFloat()
    {
        float value = reader.ReadSingle();
        if (!float.IsFinite(value))
            throw new InvalidDataException("無効な小数があります。");
        return value;
    }

    public Vector3 ReadVector3() =>
        new Vector3(ReadFloat(), ReadFloat(), ReadFloat());

    public Quaternion ReadQuaternion() =>
        new Quaternion(ReadFloat(), ReadFloat(), ReadFloat(), ReadFloat());

    public void RequireRecords(int count, int bytesPerRecord)
    {
        Stream stream = reader.BaseStream;
        if (count < 0 || (long)count * bytesPerRecord
            != stream.Length - stream.Position)
            throw new InvalidDataException("個数と長さが合いません。");
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
class Transform
{
    public Vector3 localPosition, localScale;
    public Quaternion localRotation;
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

struct Quaternion
{
    public float x, y, z, w;

    public Quaternion(float x, float y, float z, float w)
    {
        this.x = x;
        this.y = y;
        this.z = z;
        this.w = w;
    }
}
