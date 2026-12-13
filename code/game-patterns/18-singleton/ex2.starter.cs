// 釣り堀 FishingPond は、さいころの目で釣れる魚を決めます。
// さいころを自分で探さず、作るときに引数で受け取るようにしてください。TODO を書いてください。
FishingPond game = new FishingPond(new SequenceDice());
for (int i = 1; i <= 3; i++) Console.WriteLine($"ゲーム {i} 回目: {game.Cast()}");

Check("目が 1 ならフナ", new FishingPond(new FixedDice(1)).Cast(), "フナ");
Check("目が 6 ならニジマス", new FishingPond(new FixedDice(6)).Cast(), "ニジマス");

static void Check(string name, string actual, string expected) =>
    Console.WriteLine($"テスト「{name}」: {actual} → {(actual == expected ? "合格" : "不合格")}");

interface IDice
{
    int Roll();
}

class SequenceDice : IDice
{
    readonly int[] faces = { 4, 6, 2 };
    int rolls;

    public int Roll() => faces[rolls++ % faces.Length];
}

class FixedDice : IDice
{
    readonly int face;

    public FixedDice(int face) => this.face = face;

    public int Roll() => face;
}

class FishingPond
{
    // TODO: さいころを入れておくフィールド dice と、引数で受け取るコンストラクターを書く
    public FishingPond(IDice dice) { }

    // 1〜3 はフナ、4・5 はアユ、6 はニジマスです。
    public string Cast()
    {
        int face = 1; // TODO: 受け取ったさいころを振る
        return face <= 3 ? "フナ" : face <= 5 ? "アユ" : "ニジマス";
    }
}
