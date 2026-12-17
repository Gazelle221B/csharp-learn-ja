foreach (int weight in new[] { 3, 9, 10, 25 })
{
    Console.WriteLine($"{weight} kg: {Carry(new Parcel(weight, false))}");
    Console.WriteLine($"{weight} kg 割れ物: {Carry(new Parcel(weight, true))}");
}

string Carry(Parcel parcel) => parcel switch
{
    // TODO: 10 kg 以上の割れ物は "2 人で運ぶ" にする
    { Weight: >= 10 } => "台車で運ぶ",
    // TODO: 10 kg 未満の割れ物は "両手で運ぶ" にする
    _ => "そのまま運ぶ",
};

record Parcel(int Weight, bool IsFragile);
