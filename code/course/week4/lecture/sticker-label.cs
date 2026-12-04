int deskNumber = 7;
decimal grams = 12.5m;

string label = FormattableString.Invariant(
    $"受付 {deskNumber:D3} / 台紙 {grams:F2} g");
Console.WriteLine(label);
