// 写真係を包んで、撮った場面を記録する LoggedCamera を書いてください。
// 頼まれたら、場面の名前を Log に足してから、中の写真係にそのまま頼みます。TODO を書いてください。
Services.Provide(new LoggedCamera(new PhotoCamera()));
new Trip().Run();
Console.WriteLine($"記録: {string.Join("・", LoggedCamera.Log)}");

interface ICamera
{
    void Snap(string scene);
}

class PhotoCamera : ICamera
{
    public void Snap(string scene) => Console.WriteLine($"  パシャ: {scene}");
}

class LoggedCamera : ICamera
{
    readonly ICamera inner;

    public LoggedCamera(ICamera inner) => this.inner = inner;

    public static List<string> Log { get; } = new List<string>();

    public void Snap(string scene)
    {
        // TODO: scene を Log に足し、中の写真係 inner に頼む
    }
}

static class Services
{
    public static ICamera Camera { get; private set; } = new PhotoCamera();

    public static void Provide(ICamera service) => Camera = service;
}

class Trip
{
    public void Run()
    {
        Services.Camera.Snap("滝の前");
        Services.Camera.Snap("つり橋の下");
        Services.Camera.Snap("ゴール");
    }
}
