foreach (int weight in new[] { 3, 9, 10, 25 })
{
    Console.WriteLine($"{weight} kg: {Carry(new Parcel(weight, false))}");
    Console.WriteLine($"{weight} kg 割れ物: {Carry(new Parcel(weight, true))}");
}

string Carry(Parcel parcel) => parcel switch
{
    { Weight: >= 10, IsFragile: true } => "2 人で運ぶ",
    { Weight: >= 10 } => "台車で運ぶ",
    { IsFragile: true } => "両手で運ぶ",
    _ => "そのまま運ぶ",
};

record Parcel(int Weight, bool IsFragile);
