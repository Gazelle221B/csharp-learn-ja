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

    string Urgent(string message) => Notify("至急 " + message);
}

class Mail(string to) : INotifier
{
    public string Notify(string message) => $"{to}へメール: {message}";
}

class Phone(string to) : INotifier
{
    public string Notify(string message) => $"{to}へ電話: {message}";

    public string Urgent(string message) => $"{to}へすぐ電話: {message}";
}
