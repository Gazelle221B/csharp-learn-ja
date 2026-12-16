int cookies = 23;
int perBag = 5;
int bags = cookies / perBag;
int rest = cookies % perBag;
Console.WriteLine($"{bags} 袋できて {rest} 個余る");
