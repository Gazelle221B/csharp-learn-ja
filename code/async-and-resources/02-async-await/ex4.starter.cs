// 確かめる側(書き換えない)。お湯が沸いた合図は、確かめる側が出す。
// 渡した boil が呼ばれると「やかんを火にかけた」と表示される。
// 合図を待つ間に、呼び出した側の続きが進むかを確かめる
var greenWater = new TaskCompletionSource();
Task<string> green = BrewAsync("緑茶", () =>
{
    Console.WriteLine("やかんを火にかけた");
    return greenWater.Task;
});
Console.WriteLine("カップを出す");
greenWater.SetResult();
Console.WriteLine($"{await green} ができた");

var blackWater = new TaskCompletionSource();
Task<string> black = BrewAsync("紅茶", () =>
{
    Console.WriteLine("やかんを火にかけた");
    return blackWater.Task;
});
Console.WriteLine("砂糖を出す");
blackWater.SetResult();
Console.WriteLine($"{await black} ができた");

// TODO: 「緑茶: お湯を沸かし始める」と表示してから boil() が返す Task を待ち、
//       「緑茶: お湯が沸いた」と表示して、お茶の名前を返す
async Task<string> BrewAsync(string tea, Func<Task> boil)
{
    await Task.Delay(1);
    return tea;
}
