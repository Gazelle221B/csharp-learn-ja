string first = "りんご";
string second = "みかん";
string third = "ぶどう";

for (int i = 1; i <= 3; i++)
{
    (first, second, third) = (second, third, first);
    Console.WriteLine($"{i} 回目: {first} {second} {third}");
}
