string[] lunches = { "おにぎり", "焼きそば", "サンドイッチ" };
string? text = Console.ReadLine();
if (!int.TryParse(text, out int number))
{
    Console.WriteLine("番号が読めません");
}
else if (number < 1 || number > lunches.Length)
{
    Console.WriteLine("1～3 を選んでください");
}
else
{
    Console.WriteLine($"お弁当: {lunches[number - 1]}");
}
