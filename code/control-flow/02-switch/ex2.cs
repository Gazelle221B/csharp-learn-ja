int signal = 0;

string meaning = signal switch
{
    0 => "赤",
    1 => "黄",
    2 => "青",
    _ => "故障",
};

Console.WriteLine($"信号 {signal}: {meaning}");

signal = 1;
meaning = signal switch
{
    0 => "赤",
    1 => "黄",
    2 => "青",
    _ => "故障",
};
Console.WriteLine($"信号 {signal}: {meaning}");

signal = 2;
meaning = signal switch
{
    0 => "赤",
    1 => "黄",
    2 => "青",
    _ => "故障",
};
Console.WriteLine($"信号 {signal}: {meaning}");

signal = 5;
meaning = signal switch
{
    0 => "赤",
    1 => "黄",
    2 => "青",
    _ => "故障",
};
Console.WriteLine($"信号 {signal}: {meaning}");
