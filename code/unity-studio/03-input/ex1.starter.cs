// 1 コマ 100 ms。500 ms 続いたら長押し
Console.WriteLine($"2 コマ: {Judge(2)}");
Console.WriteLine($"5 コマ: {Judge(5)}");
Console.WriteLine($"8 コマ: {Judge(8)}");

string Judge(int heldFrames)
{
    string log = "";
    int heldMs = 0;
    for (int frame = 1; frame <= heldFrames; frame++)
    {
        heldMs += 100;
        // TODO: 500 ms に届いたコマで 1 度だけ「長押し」を足す
    }
    // ここで指を離す
    // TODO: 500 ms に届いていなければ「短押し」を足す
    return log;
}
