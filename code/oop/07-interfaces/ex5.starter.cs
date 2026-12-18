// 確かめる側(書き換えない)。INotifier 型の変数から呼ぶ
INotifier[] notifiers = [new Mail("総務"), new Mail("経理"), new Phone("受付"), new Phone("警備室")];

foreach (INotifier n in notifiers)
{
    Console.WriteLine(n.Notify("会議は 3 時"));
    Console.WriteLine(n.Urgent("雨もり"));
    Console.WriteLine(n.Urgent("停電"));
}

interface INotifier
{
    string Notify(string message);

    // TODO 1: 先頭に「至急 」を付けて、Notify に任せる
    string Urgent(string message) => message;
}

class Mail(string to) : INotifier
{
    public string Notify(string message) => $"{to}へメール: {message}";
}

class Phone(string to) : INotifier
{
    public string Notify(string message) => $"{to}へ電話: {message}";

    // TODO 2: Phone だけの Urgent を書く
}
