Show(new Point(1, 2), 3, 0);
Show(new Point(1, 2), 0, -5);
Show(new Point(-4, 6), 10, 1);

void Show(Point start, int dx, int dy)
{
    Point moved = Move(start, dx, dy);
    Console.WriteLine($"{start} → {moved}");
}

Point Move(Point p, int dx, int dy)
{
    p.X += dx;
    p.Y += dy;
    return p;
}

record struct Point(int X, int Y);
