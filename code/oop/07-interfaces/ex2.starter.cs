Smartphone phone = new Smartphone("Pixel");
Smartphone spare = new Smartphone("Nova");

Console.WriteLine($"用意: {phone.Model} と {spare.Model}");

// TODO 2: 両方を実装したら、すぐ上の 1 行を消し、
//         下の 8 行のコメントを外す
// ICamera camera = phone;
// IPhone call = phone;
// Console.WriteLine(camera.TakePhoto());
// Console.WriteLine(call.Dial("0120"));
// camera = spare;
// call = spare;
// Console.WriteLine(camera.TakePhoto());
// Console.WriteLine(call.Dial("117"));

interface ICamera
{
    string TakePhoto();
}

interface IPhone
{
    string Dial(string number);
}

// TODO 1: ICamera と IPhone の両方を実装する
class Smartphone(string model)
{
    public string Model => model;
}
