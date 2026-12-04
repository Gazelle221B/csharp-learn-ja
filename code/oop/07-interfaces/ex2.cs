Smartphone phone = new("Pixel");

ICamera camera = phone;
IPhone call = phone;
Console.WriteLine(camera.TakePhoto());
Console.WriteLine(call.Dial("0120"));

interface ICamera
{
    string TakePhoto();
}

interface IPhone
{
    string Dial(string number);
}

class Smartphone(string model) : ICamera, IPhone
{
    public string TakePhoto() => $"{model} で撮影";
    public string Dial(string number) => $"{model} から {number} に発信";
}
