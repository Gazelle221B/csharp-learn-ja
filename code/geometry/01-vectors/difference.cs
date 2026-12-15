int ax = 1, ay = 1;
int bx = 4, by = 5;
int dx = bx - ax, dy = by - ay;
Console.WriteLine($"行き ({dx}, {dy})");
Console.WriteLine($"帰り ({-dx}, {-dy})");
Console.WriteLine($"着いた点 ({ax + dx}, {ay + dy})");
