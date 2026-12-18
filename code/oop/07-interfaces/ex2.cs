Smartphone phone = new Smartphone("Pixel");
Smartphone spare = new Smartphone("Nova");

ICamera camera = phone;
IPhone call = phone;
Console.WriteLine(camera.TakePhoto());
Console.WriteLine(call.Dial("0120"));

camera = spare;
call = spare;
Console.WriteLine(camera.TakePhoto());
Console.WriteLine(call.Dial("117"));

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
    public string Model => model;

    public string TakePhoto() => $"{model} で撮影";
    public string Dial(string number) => $"{model} から {number} に発信";
}
