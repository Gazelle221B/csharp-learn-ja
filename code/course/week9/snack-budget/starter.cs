var snacks = new[]
{
    new Snack("焼き団子", 120),
    new Snack("せんべい", 80),
    new Snack("ほうじ茶", 160),
    new Snack("最中", 200)
};

string input = Console.ReadLine() ?? "";

// TODO: 入力を確認し、予算以下の品名を登録順に表示してください。
// TODO: 候補がない場合と入力が正しくない場合の表示も決めてください。

record Snack(string Name, int Price);
