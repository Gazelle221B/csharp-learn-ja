// からくり人形の芸を、3 人が 1 つずつ書きました。どの芸も、舞台(Stage)の中身を直接さわります。
// 舞台の決まり: 人形は 7 マスの舞台(位置 0〜6)から出ない。芸を 1 つ終えるたびに、拍手が 1 増える。
Stage stage = new Stage();
List<ITrick> program = new List<ITrick> { new WalkThree(), new WalkThree(), new Spin(), new Spotlight() };

Console.WriteLine($"はじめ → {stage.Draw()}");
foreach (ITrick trick in program)
{
    trick.Perform(stage);
    Console.WriteLine($"{trick.Name} → {stage.Draw()}");
}

class Stage
{
    public int Position { get; set; } = 1;
    public char Facing { get; set; } = '>'; // > は右向き、< は左向き
    public string Light { get; set; } = "白";
    public int Applause { get; set; }

    // 舞台の外にいるときは、人形が描かれません。
    public string Draw()
    {
        string line = "";
        for (int x = 0; x < 7; x++)
        {
            line += x == Position ? Facing.ToString() : ".";
        }
        return $"{line}  照明 {Light}  拍手 {Applause}";
    }
}

interface ITrick
{
    string Name { get; }
    void Perform(Stage stage);
}

// 1 人目: 向いている方へ 3 マス進む(舞台の端を調べていない)
class WalkThree : ITrick
{
    public string Name => "3 歩進む";

    public void Perform(Stage stage)
    {
        stage.Position += stage.Facing == '>' ? 3 : -3;
        stage.Applause += 1;
    }
}

// 2 人目: くるりと向きを変える(拍手を増やすのを忘れた)
class Spin : ITrick
{
    public string Name => "回る";

    public void Perform(Stage stage) => stage.Facing = stage.Facing == '>' ? '<' : '>';
}

// 3 人目: 照明を赤にする
class Spotlight : ITrick
{
    public string Name => "赤い光";

    public void Perform(Stage stage)
    {
        stage.Light = "赤";
        stage.Applause += 1;
    }
}
