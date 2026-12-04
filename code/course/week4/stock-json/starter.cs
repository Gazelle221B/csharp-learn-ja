using System.Text.Json;

string? input = Console.ReadLine();
if (input is null)
{
    Console.WriteLine("入力エラー");
    return;
}

try
{
    using JsonDocument stock = JsonDocument.Parse(input);
    // TODO: paper と ribbon を調べ、範囲内の整数なら組める数を表示する。
    Console.WriteLine("入力エラー");
}
catch (JsonException)
{
    Console.WriteLine("入力エラー");
}
