// 3 つを先に始めておく。いちばん長く待つ t3 を、先頭に並べている
Task<int> t3 = SquareAsync(3);
Task<int> t1 = SquareAsync(1);
Task<int> t2 = SquareAsync(2);

// TODO: Task.WhenAll で 3 つをまとめて待ち、結果を results に入れる。t3, t1, t2 の順に渡す
int[] results = [];

// 確かめる側(書き換えない)。結果は、終わった順ではなく、渡した順に並ぶ
Console.WriteLine(string.Join(",", results));
Console.WriteLine($"合計 {results.Sum()}");

async Task<int> SquareAsync(int n)
{
    await Task.Delay(n * 10);
    return n * n;
}
