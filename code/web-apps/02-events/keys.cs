string[] rows = { "くるみ", "あん" };
int position = 0;
string key = rows[position];
Array.Reverse(rows);
Console.WriteLine($"位置で選ぶ {rows[position]}");
Console.WriteLine($"キーで選ぶ {rows.Single(x => x == key)}");
