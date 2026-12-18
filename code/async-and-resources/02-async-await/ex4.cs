// 確かめる側(書き換えない)。お湯を待つ間に、呼び出した側の続きが進むかを確かめる
Task<string> green = BrewAsync("緑茶", 30);
Console.WriteLine("カップを出す");
Console.WriteLine($"{await green} ができた");

Task<string> black = BrewAsync("紅茶", 10);
Console.WriteLine("砂糖を出す");
Console.WriteLine($"{await black} ができた");

async Task<string> BrewAsync(string tea, int ms)
{
    Console.WriteLine($"{tea}: お湯を沸かし始める");
    await Task.Delay(ms);
    Console.WriteLine($"{tea}: お湯が沸いた");
    return tea;
}
