int stock = 3;
int copy = stock;
stock -= 2;
Console.WriteLine($"前に読んだ値 {copy}個");
Console.WriteLine($"店の在庫 {stock}個");
copy = stock;
Console.WriteLine($"読み直した値 {copy}個");
