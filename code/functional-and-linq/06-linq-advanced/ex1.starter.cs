// 頭文字が最初に出てくる順は c、b、a。個数は a が 2、b が 3、c が 1
string[] words = ["cherry", "banana", "apple", "blueberry", "avocado", "blackberry"];

// TODO: 頭文字ごとにまとめ、頭文字の順(a、b、c)に並べる
var groups = words.GroupBy(w => '?');

// 確かめる側(書き換えない)。頭文字と、その頭文字の単語の数を表示する
foreach (var g in groups)
{
    Console.WriteLine($"{g.Key}: {g.Count()}");
}
