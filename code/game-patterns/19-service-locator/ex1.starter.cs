// 川下りの途中で、記念写真を撮ります。写真係の約束は ICamera です。
// 案内所 Services に、はじめから入れておく「何もしない写真係」NoCamera を書いてください。TODO を書いてください。
Trip trip = new Trip();

Console.WriteLine("写真係を登録しないで下る:");
trip.Run();
Console.WriteLine($"何もしない写真係が受けた頼み: {NoCamera.Calls} 回");

Console.WriteLine("写真係を登録して下る:");
Services.Provide(new PhotoCamera());
trip.Run();

interface ICamera
{
    void Snap(string scene);
}

class PhotoCamera : ICamera
{
    public void Snap(string scene) => Console.WriteLine($"  パシャ: {scene}");
}

// TODO: ICamera を守り、Snap では何もしないで Calls を 1 増やす
class NoCamera
{
    public static int Calls { get; private set; }
}

static class Services
{
    public static ICamera? Camera { get; private set; } // TODO: はじめから new NoCamera() を入れる

    public static void Provide(ICamera service) => Camera = service;
}

class Trip
{
    public void Run()
    {
        Services.Camera?.Snap("滝の前");
        Services.Camera?.Snap("ゴール");
    }
}
