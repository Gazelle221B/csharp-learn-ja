string weightText = Console.ReadLine() ?? "";
string fragileText = Console.ReadLine() ?? "";

// TODO: 重さの範囲と、割れ物の回答を確認してください。
// TODO: Parcel を作り、割れ物の条件を優先して行き先を表示してください。

record Parcel(int Weight, bool Fragile);
