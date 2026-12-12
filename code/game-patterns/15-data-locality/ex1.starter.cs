// 雨粒を struct の配列に並べ、毎フレーム Y を Speed だけ増やします。TODO を書いてください。
// foreach で取り出した drop は写しなので、drop.Y を書き換えても配列の中は変わりません。
Drop[] drops = new Drop[5];
for (int i = 0; i < drops.Length; i++) drops[i] = new Drop { Y = 0, Speed = i + 1 };

for (int frame = 1; frame <= 3; frame++)
{
    for (int i = 0; i < drops.Length; i++)
    {
        // TODO: 配列の中の drops[i] の Y を、drops[i].Speed だけ増やす
    }
    Console.WriteLine($"{frame}: {string.Join(" ", drops.Select(drop => drop.Y))}");
}

struct Drop
{
    public int Y;
    public int Speed;
}
