// 飛行中に l で下り、充電中に c で線を外して着地するようにします。
DroneState state = DroneState.Landed;
int battery = 30;

string input = "cucul";
for (int frame = 1; frame <= input.Length; frame++)
{
    char key = input[frame - 1];
    switch (state)
    {
        case DroneState.Landed:
            if (key == 'u') state = DroneState.Flying;
            if (key == 'c') state = DroneState.Charging;
            break;
        case DroneState.Flying:
            // TODO: l が押されたら、着地(Landed)にする
            break;
        case DroneState.Charging:
            // TODO: c が押されたら、着地(Landed)にする
            break;
    }

    if (state == DroneState.Flying) battery -= 10;
    if (state == DroneState.Charging) battery += 20;
    Console.WriteLine($"{frame}: {key} → {state}、電池 {battery}");
}

// 着地・飛行・充電の 3 つのうち、いつも 1 つだけになります。
enum DroneState { Landed, Flying, Charging }
