// 充電の様子 ChargingState を書きます。毎フレーム電池を 20 増やし(100 まで)、
// c が押されたら線を外して着地に移ります。TODO の 2 か所を書いてください。
Drone drone = new Drone();

string input = "c...cu";
for (int frame = 1; frame <= input.Length; frame++)
{
    char key = input[frame - 1];
    drone.Handle(key);
    drone.Update();
    Console.WriteLine($"{frame}: {key} → {drone.State.Name}、電池 {drone.Battery}、プロペラ {(drone.Propeller ? "回る" : "止まる")}");
}

class Drone
{
    public IDroneState State { get; private set; } = new LandedState();
    public int Battery { get; set; } = 30;
    public bool Propeller { get; set; }

    // 様子が「次はこれ」と返したら、出る仕事 → 入れ替え → 入る仕事 の順にします。
    public void Handle(char key) => ChangeTo(State.Handle(this, key));
    public void Update() => ChangeTo(State.Update(this));

    void ChangeTo(IDroneState? next)
    {
        if (next == null) return;
        State.Exit(this);
        State = next;
        State.Enter(this);
    }
}

// 次の様子に移るときは、その様子を返します。移らないときは null を返します。
interface IDroneState
{
    string Name { get; }
    IDroneState? Handle(Drone drone, char key);
    IDroneState? Update(Drone drone);
    void Enter(Drone drone);
    void Exit(Drone drone);
}

class LandedState : IDroneState
{
    public string Name => "着地";

    public IDroneState? Handle(Drone drone, char key) => key switch
    {
        'u' => new FlyingState(),
        'c' => new ChargingState(),
        _ => null,
    };

    public IDroneState? Update(Drone drone) => null;
    public void Enter(Drone drone) { }
    public void Exit(Drone drone) { }
}

class FlyingState : IDroneState
{
    int photos; // この飛行で撮った枚数。飛ぶたびに新しい FlyingState を作るので、0 から数える

    public string Name => "飛行";

    public IDroneState? Handle(Drone drone, char key)
    {
        if (key == 'p') photos++;
        return key == 'l' ? new LandedState() : null;
    }

    public IDroneState? Update(Drone drone)
    {
        drone.Battery -= 10;
        return drone.Battery == 0 ? new LandedState() : null;
    }

    public void Enter(Drone drone) => drone.Propeller = true;

    public void Exit(Drone drone)
    {
        drone.Propeller = false;
        Console.WriteLine($"   着陸: この飛行で {photos} 枚");
    }
}

class ChargingState : IDroneState
{
    public string Name => "充電";

    public IDroneState? Handle(Drone drone, char key)
    {
        // TODO: c が押されたら着地の様子を返す。それ以外は null
        return null;
    }

    public IDroneState? Update(Drone drone)
    {
        // TODO: 電池を 20 増やす。ただし 100 を超えないようにする
        return null;
    }

    public void Enter(Drone drone) { }
    public void Exit(Drone drone) { }
}
