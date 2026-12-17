int year = 1900;
bool isLeap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");

year = 2000;
isLeap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");

year = 2024;
isLeap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");

year = 2023;
isLeap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");
