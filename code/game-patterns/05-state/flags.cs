// ドローンの様子を、bool の旗 2 本で覚えます。
// u で飛ぶ、l で下りる、c で充電の線をつなぐ・外す。飛ぶと電池が減り、充電すると増えます。
bool flying = false;
bool charging = false;
int battery = 30;

string input = "cucu";
for (int frame = 1; frame <= input.Length; frame++)
{
    char key = input[frame - 1];
    if (key == 'u') flying = true;
    if (key == 'l') flying = false;
    if (key == 'c') charging = !charging;

    if (flying) battery -= 10;
    if (charging) battery += 20;

    string warning = flying && charging ? "  ⚠ 線をつないだまま飛んでいる" : "";
    Console.WriteLine($"{frame}: {key} → 飛ぶ {flying}、充電 {charging}、電池 {battery}{warning}");
}
