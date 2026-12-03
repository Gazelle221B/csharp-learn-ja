string first = "りんご";
string second = "みかん";
string third = "ぶどう";

(first, second, third) = (second, third, first);

Console.WriteLine($"{first} {second} {third}");
