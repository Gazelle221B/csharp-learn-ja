foreach (string day in new[] { "sat", "sun", "?" })
{
    string reply = day switch
    {
        "sat" => "200 くるみパン",
        "sun" => "200 商品なし",
        _ => "400 曜日を確認"
    };
    Console.WriteLine($"{day} → {reply}");
}
