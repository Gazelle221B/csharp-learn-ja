string?[] words = ["apple", null, "kiwi", "", null];

int total = 0;
foreach (string? w in words)
{
    // TODO: w が null のときは 0 とみなして、文字数を total に足す
    //       (?. と ?? を組み合わせる)
}

Console.WriteLine($"合計文字数: {total}");
