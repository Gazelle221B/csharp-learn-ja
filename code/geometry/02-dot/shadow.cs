double ux = 3.0 / 5, uy = 4.0 / 5;
double x = 3, y = 1;
double along = ux * x + uy * y;
Console.WriteLine(FormattableString.Invariant($"前へ {along:0.0}"));
double px = ux * along, py = uy * along;
Console.WriteLine(FormattableString.Invariant($"影 ({px:0.00}, {py:0.00})"));
