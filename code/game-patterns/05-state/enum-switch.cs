// ドローンの様子を、enum の 1 つの値で覚えます。今の様子で switch し、その中でキーを見ます。
DroneState state = DroneState.Landed;
int battery = 30;

string input = "cucu";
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
            if (key == 'l') state = DroneState.Landed;
            break;
        case DroneState.Charging:
            if (key == 'c') state = DroneState.Landed;
            break;
    }

    if (state == DroneState.Flying) battery -= 10;
    if (state == DroneState.Charging) battery += 20;
    Console.WriteLine($"{frame}: {key} → {state}、電池 {battery}");
}

// 着地・飛行・充電の 3 つのうち、いつも 1 つだけになります。
enum DroneState { Landed, Flying, Charging }
