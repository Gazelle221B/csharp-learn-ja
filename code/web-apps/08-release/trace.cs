string version = "v2";
foreach (string issue in new[] { "名前", "接続", "アプリ", "なし" })
{
    string result = issue switch
    {
        "名前" => "宛先不明",
        "接続" => "HTTPS接続に失敗",
        "アプリ" => $"{version} GET /menu 500",
        _ => $"{version} GET /menu 200"
    };
    Console.WriteLine(result);
}
