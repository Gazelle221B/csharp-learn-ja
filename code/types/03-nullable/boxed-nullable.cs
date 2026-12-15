int? seat = 12;
int? empty = null;
object? a = seat;
object? b = empty;

Console.WriteLine($"a の中: {a?.GetType().Name ?? "何もない"}");
Console.WriteLine($"b の中: {b?.GetType().Name ?? "何もない"}");

int? back = (int?)b;
Console.WriteLine($"b を戻すと、値はあるか: {back.HasValue}");
