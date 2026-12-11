// 第3回で使う、ssh のログに似た練習用のログを 300 行作ります。
// 何度実行しても同じ内容になるよう、乱数は使わず、行の番号から中身を決めます。
// IP アドレスは、説明に使うために予約された範囲(192.0.2.x など)だけを使います。

// 名前の出やすさを変えるため、同じ名前を何回か並べておきます(admin は 6 回、guest は 1 回)。
string[] names = {
    "admin", "ubuntu", "test", "oracle", "postgres", "guest", "admin",
    "ubuntu", "test", "oracle", "postgres", "admin", "ubuntu", "test",
    "oracle", "admin", "ubuntu", "test", "admin", "ubuntu", "admin",
};
string[] hosts = { "192.0.2.10", "198.51.100.23", "203.0.113.5", "192.0.2.77", "198.51.100.140", "203.0.113.88", "192.0.2.201" };
int invalid = 0;
for (int i = 0; i < 300; i++)
{
    int minute = i / 5;
    int second = (i * 13) % 60;
    int port = 40000 + (i * 37) % 20000;
    string host = hosts[(i * 3) % hosts.Length];
    string message;
    if (i == 137)
    {
        // わざと紛らわしい名前の利用者を 1 行だけ混ぜます(第3回の「欲張りな .*」で使います)。
        message = $"Disconnected from invalid user Disconnected from {host} port {port} [preauth]";
    }
    else if (i % 10 < 6)
    {
        string user = names[(invalid * 8) % names.Length];
        invalid++;
        message = $"Disconnected from invalid user {user} {host} port {port} [preauth]";
    }
    else if (i % 10 < 8)
    {
        message = $"Disconnected from authenticating user root {host} port {port} [preauth]";
    }
    else if (i % 10 == 8)
    {
        message = $"Connection closed by {host} port {port} [preauth]";
    }
    else
    {
        message = $"Accepted publickey for learner from {host} port {port} ssh2";
    }
    // Windows でも Mac や Linux と同じ改行(\n だけ)にするため、WriteLine ではなく Write と \n を使います。
    Console.Write($"Dec 01 09:{minute:D2}:{second:D2} server sshd[{2000 + i}]: {message}\n");
}
