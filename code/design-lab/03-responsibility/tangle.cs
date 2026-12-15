var desk = new Desk();
Console.WriteLine(desk.Lend(2));
desk.Left = 3; // 表示を戻すつもりで、在庫まで戻した
Console.WriteLine(desk.Lend(2));
Console.WriteLine($"計{desk.Given}枚貸出");

class Desk
{
    public int Left = 3;
    public int Given;
    public string Lend(int want)
    {
        if (want < 1 || want > 3 || want > Left) return "見送り";
        Given += want;
        Left -= want;
        return $"貸出{want}枚 残り{Left}枚";
    }
}
