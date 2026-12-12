// 飛び始めにプロペラを回し、下りたら止めて、その飛行で撮った写真の枚数を知らせます。
// p で写真を撮ります。電池が 0 になると、飛行中でも下ります。
DroneState state = DroneState.Landed;
int battery = 30;
bool propeller = false;
int photos = 0; // 飛行中にだけ意味がある数

string input = "uppccul";
for (int frame = 1; frame <= input.Length; frame++)
{
    char key = input[frame - 1];
    switch (state)
    {
        case DroneState.Landed:
            if (key == 'u')
            {
                state = DroneState.Flying;
                propeller = true;
                photos = 0;
            }
            if (key == 'c') state = DroneState.Charging;
            break;
        case DroneState.Flying:
            if (key == 'p') photos++;
            if (key == 'l')
            {
                state = DroneState.Landed;
                propeller = false;
                Console.WriteLine($"   着陸: この飛行で {photos} 枚");
            }
            break;
        case DroneState.Charging:
            if (key == 'c') state = DroneState.Landed;
            break;
    }

    if (state == DroneState.Flying)
    {
        battery -= 10;
        if (battery == 0)
        {
            // 下りるときの仕事を、ここにも書かないといけない(書き忘れている)
            state = DroneState.Landed;
        }
    }
    if (state == DroneState.Charging) battery += 20;
    Console.WriteLine($"{frame}: {key} → {state}、電池 {battery}、プロペラ {(propeller ? "回る" : "止まる")}");
}

enum DroneState { Landed, Flying, Charging }
