int signal = 2;

string meaning = signal switch
{
    0 => "赤",
    1 => "黄",
    2 => "青",
    _ => "故障",
};

Console.WriteLine($"信号 {signal}: {meaning}");
