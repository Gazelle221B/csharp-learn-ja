// メソッドに渡すときも、値型は既定でコピーが渡される。
int n = 10;
AddOne(n);
Console.WriteLine($"AddOne の後: {n}");
AddOneRef(ref n);
Console.WriteLine($"AddOneRef の後: {n}");

var box = new Box { Value = 10 };
ChangeBox(box);
Console.WriteLine($"ChangeBox の後: {box.Value}");
ReplaceBox(box);
Console.WriteLine($"ReplaceBox の後: {box.Value}");

void AddOne(int x)
{
    x++;  // 手元のコピーを増やすだけ
}

void AddOneRef(ref int x)
{
    x++;  // 呼び出し元の変数そのものを増やす
}

void ChangeBox(Box b)
{
    b.Value = 99;  // 参照の先の中身を書き換える
}

void ReplaceBox(Box b)
{
    b = new Box { Value = -1 };  // 手元の参照を差し替えるだけ
}

class Box
{
    public int Value;
}
