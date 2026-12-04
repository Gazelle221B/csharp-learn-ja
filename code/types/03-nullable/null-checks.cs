// null の判定は is null / is not null が確実。
string? text = GetText(false);

if (text is null)
{
    Console.WriteLine("text は null");
}

text = GetText(true);
if (text is not null)
{
    // ここでは text は null ではないと、コンパイラが理解する
    Console.WriteLine($"長さ: {text.Length}");
}

// 戻り値の null を確かめずに使うと、実行時に NullReferenceException になる。
string? maybe = GetText(false);
try
{
    Console.WriteLine(maybe!.Length);   // ! で警告を黙らせても、null のままなら例外
}
catch (NullReferenceException)
{
    Console.WriteLine("NullReferenceException が発生");
}

// null 許容でない引数に null を渡そうとすると、コンパイラが警告する。
// Greet(null);   // 警告 CS8625(コメントを外して確かめてみよう)
Greet("Hanako");

string? GetText(bool exists) => exists ? "hello" : null;

void Greet(string who) => Console.WriteLine($"こんにちは、{who}さん");
