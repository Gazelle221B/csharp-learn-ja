var news = new NewsPublisher();

EventHandler<string> reader = (sender, title) => Console.WriteLine($"読者: {title}");
news.Published += reader;

news.Publish("速報 1");
news.Publish("速報 2");

news.Published -= reader;

news.Publish("速報 3");
Console.WriteLine("終了");

class NewsPublisher
{
    public event EventHandler<string>? Published;

    public void Publish(string title) => Published?.Invoke(this, title);
}
