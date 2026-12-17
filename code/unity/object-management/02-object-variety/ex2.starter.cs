// 番号 2 の形と番号 1 の材質は、Inspector で欄が空のままです。
ShapeFactory factory = new ShapeFactory(
    new string?[] { "立方体", "球", null, "カプセル" },
    new string?[] { "つや多", null, "つや少" });

Console.WriteLine("形と材質の番号");
foreach ((int shapeId, int materialId) in new[]
{
    (0, 0), (3, 2), (2, 0), (4, 0), (-1, 0), (0, 1), (0, 3), (0, -1),
    (5, 0), (-2, 0), (0, 4), (0, -2),
})
{
    string result = factory.HasVariant(shapeId, materialId) ? "ある" : "ない";
    Console.WriteLine(FormattableString.Invariant(
        $"{shapeId} と {materialId}: {result}"));
}

Load("1 版", 1, 2, WriteFile(
    1, 0, -1f, 0.5f, 2f, 0.5f, 0.2f, 0.8f, 1f,
    3, 2, 3f, 4f, 5f, 0.1f, 0.9f, 0.3f, 1f));
Load("0 版", 0, 2, WriteFile(6f, 7f, 8f, -9f, 1.5f, 2.5f));
Load("1 版、材質 1", 1, 1, WriteFile(
    0, 1, 1f, 1f, 1f, 1f, 1f, 1f, 1f));
Load("1 版、形 2", 1, 1, WriteFile(
    2, 0, 1f, 1f, 1f, 1f, 1f, 1f, 1f));

void Load(string title, int version, int count, byte[] file)
{
    Console.WriteLine(title);
    using BinaryReader reader = new BinaryReader(new MemoryStream(file));
    try
    {
        for (int i = 0; i < count; i++)
            ShapeData.Read(reader, version, factory).Show(factory);
        long left = file.Length - reader.BaseStream.Position;
        if (left > 0) Console.WriteLine($"{left} バイト余った");
    }
    catch (Exception error)
        when (error is IOException || error is InvalidDataException)
    {
        Console.WriteLine("断る");
    }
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

class ShapeFactory
{
    public readonly string?[] prefabs, materials;

    public ShapeFactory(string?[] prefabs, string?[] materials)
    {
        this.prefabs = prefabs;
        this.materials = materials;
    }

    public bool HasVariant(int shapeId, int materialId)
    {
        // TODO: 形と材質のどちらも、番号が範囲の中で、欄が空でないか調べる
        return true;
    }
}

readonly struct ShapeData
{
    readonly int shapeId, materialId;
    readonly Vector3 position;
    readonly Color color;

    ShapeData(int shapeId, int materialId, Vector3 position, Color color)
    {
        this.shapeId = shapeId;
        this.materialId = materialId;
        this.position = position;
        this.color = color;
    }

    public static ShapeData Read(
        BinaryReader reader, int version, ShapeFactory factory)
    {
        // TODO: 番号を読んで確かめてから、位置と色を読む
        //       0 版にない番号は 0、色は白で補う
        int shapeId = 0;
        int materialId = 0;
        Vector3 position = new Vector3(0f, 0f, 0f);
        Color color = Color.white;
        return new ShapeData(shapeId, materialId, position, color);
    }

    static Vector3 ReadVector3(BinaryReader reader) => new Vector3(
        reader.ReadSingle(), reader.ReadSingle(), reader.ReadSingle());

    static Color ReadColor(BinaryReader reader) => new Color(
        reader.ReadSingle(), reader.ReadSingle(),
        reader.ReadSingle(), reader.ReadSingle());

    public void Show(ShapeFactory factory)
    {
        Console.WriteLine(
            $"{factory.prefabs[shapeId]}・{factory.materials[materialId]}");
        Vector3 p = position;
        Console.WriteLine(
            $"位置 ({Format(p.x)}, {Format(p.y)}, {Format(p.z)})");
        Color c = color;
        Console.WriteLine(
            $"色 {Format(c.r)} {Format(c.g)} {Format(c.b)} {Format(c.a)}");
    }

    static string Format(float value) =>
        FormattableString.Invariant($"{NormalizeZero(value):F1}");

    // 0 に負の符号が付いても、同じ 0 として表示する
    static float NormalizeZero(float value) => value == 0f ? 0f : value;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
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

struct Color
{
    public float r, g, b, a;

    public static Color white => new Color(1f, 1f, 1f, 1f);

    public Color(float r, float g, float b, float a)
    {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }
}
