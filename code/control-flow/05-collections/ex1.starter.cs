var names = new List<string> { "田中", "佐藤", "鈴木" };

// TODO: 次の順に操作する
//   1. "高橋" を末尾に追加する
//   2. "佐藤" を削除する
//   3. 先頭に "山田" を挿入する(Insert(0, ...))
// その後、件数と中身を表示する(下の行は書いてあるので、そのままでよい)

Console.WriteLine($"{names.Count} 人: {string.Join(", ", names)}");
