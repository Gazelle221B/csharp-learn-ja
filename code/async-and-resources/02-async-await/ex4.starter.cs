// 確かめる側(書き換えない)。お湯を待つ間に、呼び出した側の続きが進むかを確かめる
Task<string> green = BrewAsync("緑茶", 30);
Console.WriteLine("カップを出す");
Console.WriteLine($"{await green} ができた");

Task<string> black = BrewAsync("紅茶", 10);
Console.WriteLine("砂糖を出す");
Console.WriteLine($"{await black} ができた");

// TODO: 「緑茶: お湯を沸かし始める」と表示してから ms ミリ秒待ち、
//       「緑茶: お湯が沸いた」と表示して、お茶の名前を返す
async Task<string> BrewAsync(string tea, int ms)
{
    await Task.Delay(1);
    return tea;
}
