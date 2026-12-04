var names = new List<string> { "田中", "佐藤", "鈴木" };

names.Add("高橋");
names.Remove("佐藤");
names.Insert(0, "山田");

Console.WriteLine($"{names.Count} 人: {string.Join(", ", names)}");
