// 釣れた魚の大きさを足していく「はかり」Scale を作り、竿に登録します。竿(Rod)は書き換えません。TODO の 2 か所を書いてください。
Rod rod = new Rod();
rod.Caught += fish => Console.WriteLine("  音: ♪ピロン");
Scale scale = new Scale();
// TODO: scale の OnCaught を、竿の Caught に登録する

rod.Catch(new Fish("フナ", 20));
rod.Catch(new Fish("コイ", 55));

record Fish(string Name, int Size);

class Rod
{
    public event Action<Fish>? Caught;

    public void Catch(Fish fish)
    {
        Console.WriteLine($"{fish.Name} {fish.Size}cm が釣れた");
        Caught?.Invoke(fish);
    }
}

class Scale
{
    int total;

    public void OnCaught(Fish fish)
    {
        // TODO: total に魚の大きさを足し、「  はかり: 合計 ○cm」と表示する
    }
}
