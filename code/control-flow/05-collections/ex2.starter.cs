var prices = new Dictionary<string, int>
{
    ["コーヒー"] = 350,
    ["紅茶"] = 300,
    ["ケーキ"] = 450,
};

string[] order = { "コーヒー", "ケーキ", "ラーメン", "紅茶" };
int total = 0;

// TODO: order の各品物について、prices から値段を調べる(TryGetValue)
//   ・あれば total に足す
//   ・なければ「ラーメンはメニューにありません」の形で 1 行表示する
// 最後の合計表示は書いてあるので、そのままでよい

Console.WriteLine($"合計: {total} 円");
