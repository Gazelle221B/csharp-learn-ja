string first = "りんご";
string second = "みかん";
string third = "ぶどう";

for (int i = 1; i <= 3; i++)
{
    // TODO: タプルの代入 1 行で、3 つの値を左へ 1 つずつ回す
    //       (first <- second, second <- third, third <- first)
    Console.WriteLine($"{i} 回目: {first} {second} {third}");
}
