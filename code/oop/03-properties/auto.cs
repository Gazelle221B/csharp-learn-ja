// 自動実装プロパティ: バッキングフィールドをコンパイラが用意する
Member m = new Member
{
    Name = "Sato",      // required: 必ず初期化しなければならない
    Level = 3,          // init: 初期化のときだけ設定できる
};

m.Visits++;             // set は外から使える
m.Visits++;
m.Show();

// m.Level = 4;         // コンパイルエラー: init は作成後に変更できない
// m.Id = 5;            // コンパイルエラー: private set は外から使えない

class Member
{
    public required string Name { get; init; }
    public int Level { get; init; } = 1;
    public int Visits { get; set; }
    public int Id { get; private set; } = 100;

    public void Show()
    {
        Console.WriteLine($"{Name} (Lv{Level}) 来店 {Visits} 回 ID={Id}");
    }
}
