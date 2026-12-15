System.Collections.ArrayList steps = new();
steps.Add(3200);
steps.Add("4100");   // うっかり文字列で入れた
Console.WriteLine($"{steps.Count} 日分を入れた");

try
{
    foreach (int step in steps)   // int として取り出す
    {
        Console.WriteLine($"{step} 歩");
    }
}
catch (InvalidCastException)
{
    Console.WriteLine("int として取り出せない");
}
