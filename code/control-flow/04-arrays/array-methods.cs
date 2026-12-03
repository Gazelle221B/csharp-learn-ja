int[] a = { 5, 3, 9, 1, 7 };

Array.Sort(a); // 配列そのものを昇順に並べ替える
Console.WriteLine($"Sort 後:    {string.Join(" ", a)}");

Array.Reverse(a); // 要素の並びを逆にする
Console.WriteLine($"Reverse 後: {string.Join(" ", a)}");

// IndexOf は最初に見つかった添字を返す。見つからなければ -1。
Console.WriteLine($"9 の位置: {Array.IndexOf(a, 9)}");
Console.WriteLine($"100 の位置: {Array.IndexOf(a, 100)}");

// 文字列の配列も並べ替えられる(順序は文字コード順)。
string[] words = { "pear", "apple", "fig" };
Array.Sort(words);
Console.WriteLine(string.Join(", ", words));

// Copy と Clone: 配列を代入しても、同じ配列を指すだけでコピーではない。
int[] same = a;
int[] copy = (int[])a.Clone();
a[0] = 0;
Console.WriteLine($"same[0] = {same[0]}、copy[0] = {copy[0]}");

// サイズを変えられないので、長さが違う配列が欲しいときは作り直す。
Array.Resize(ref copy, 7);
Console.WriteLine($"Resize 後の長さ: {copy.Length}、末尾 = {copy[^1]}");
