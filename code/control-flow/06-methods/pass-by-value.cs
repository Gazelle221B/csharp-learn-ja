// 引数は「値のコピー」が渡される。メソッド内で書き換えても、呼び出し元の変数は変わらない。
int x = 10;
TryChange(x);
Console.WriteLine($"呼び出し後の x = {x}");

// ただし配列のような参照型は、同じ配列を指す参照がコピーされる。
// 中身を書き換えると、呼び出し元からも変化が見える。
int[] data = { 1, 2, 3 };
Fill(data);
Console.WriteLine(string.Join(", ", data));

void TryChange(int n)
{
    n = 99;
    Console.WriteLine($"メソッド内の n = {n}");
}

void Fill(int[] array)
{
    for (int i = 0; i < array.Length; i++)
    {
        array[i] = 0;
    }
}
