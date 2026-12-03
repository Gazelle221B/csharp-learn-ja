Smartphone phone = new("Pixel");

// TODO: Smartphone に両方のインターフェースを実装し、下の 4 行のコメントを外す
// ICamera camera = phone;
// IPhone call = phone;
// Console.WriteLine(camera.TakePhoto());
// Console.WriteLine(call.Dial("0120"));

interface ICamera
{
    string TakePhoto();
}

interface IPhone
{
    string Dial(string number);
}

class Smartphone(string model)
{
}
