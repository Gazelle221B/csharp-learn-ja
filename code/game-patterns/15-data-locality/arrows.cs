// class の配列と struct の配列で、配列の中に入っている物を比べます。

// class: 配列には、雨粒の置き場を指す矢印(参照)が並びます。
ClassDrop[] classDrops = { new ClassDrop(), new ClassDrop(), new ClassDrop() };
ClassDrop picked = classDrops[0];
picked.Y = 5;
Console.WriteLine($"class: 取り出した物を 5 にすると、配列の中も {classDrops[0].Y}");

// struct: 配列には、雨粒の値そのものが並びます。取り出すと写しになります。
StructDrop[] structDrops = new StructDrop[3];
StructDrop copy = structDrops[0];
copy.Y = 5;
Console.WriteLine($"struct: 取り出した物を 5 にしても、配列の中は {structDrops[0].Y}");
structDrops[0].Y = 5; // 配列の中の値に、直接書く
Console.WriteLine($"struct: structDrops[0].Y に直接書くと {structDrops[0].Y}");

class ClassDrop
{
    public int Y;
}

struct StructDrop
{
    public int Y;
}
