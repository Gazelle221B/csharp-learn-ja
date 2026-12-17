string?[] words = ["apple", null, "kiwi", "", null, "fig"];

int total = 0;
int missing = 0;
foreach (string? w in words)
{
    // TODO 1: w が null のときは 0 とみなして、文字数を total に足す
    //         (?. と ?? を組み合わせる)
    // TODO 2: w が null のときだけ、missing を 1 増やす
}

Console.WriteLine($"合計文字数: {total}");
Console.WriteLine($"null の個数: {missing}");
