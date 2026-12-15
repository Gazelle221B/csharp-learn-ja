const int PageSize = 32;
var table = new Dictionary<int, int> { [0] = 2, [1] = 5, [2] = 1 };
int[] addresses = [10, 40, 70, 100];
foreach (int address in addresses)
{
    int page = address / PageSize;
    int offset = 0;   // TODO: ページの先頭から数えた位置を求める
    // TODO: 表にあれば実際の番地を、なければ「ページフォールト」を表示する
    Console.WriteLine($"{address}: ページ {page} の {offset}");
}
