var news = new NewsPublisher();

EventHandler<string> reader = (sender, title) => Console.WriteLine($"読者: {title}");
EventHandler<string> archive = (sender, title) => Console.WriteLine($"記録: {title}");
news.Published += reader;
news.Published += archive;

// 確かめる側(書き換えない)。速報 1 と 2 は、読者と記録の両方に届く
news.Publish("速報 1");
news.Publish("速報 2");

// TODO: reader の購読だけを解除する。archive は残す

// 確かめる側(書き換えない)。速報 3 は、記録だけに届くはず
news.Publish("速報 3");
Console.WriteLine("終了");

class NewsPublisher
{
    public event EventHandler<string>? Published;

    public void Publish(string title) => Published?.Invoke(this, title);
}
