Fruit[] shelf = [new("柿", 120, 3), new("桃", 300, 0), new("梨", 80, 9)];
IQueryable<Fruit> query = shelf.AsQueryable();

// IQueryable の変数のまま Where を付ける
var kept = query.Where(f => f.Price > 99);
Console.WriteLine("IQueryable のまま");
Console.WriteLine($"  木で頼む: {kept is IQueryable<Fruit>}");

// 同じ物を IEnumerable の変数に入れてから Where を付ける
IEnumerable<Fruit> plain = query;
var lost = plain.Where(f => f.Price > 99);
Console.WriteLine("IEnumerable に入れた後");
Console.WriteLine($"  木で頼む: {lost is IQueryable<Fruit>}");

Console.WriteLine($"件数: {kept.Count()} と {lost.Count()}");

record Fruit(string Name, int Price, int Stock);
