string day = "火";

switch (day)
{
    case "火":
    case "木":
        Console.WriteLine($"{day}曜日: 燃えるごみ");
        break;
    case "水":
        Console.WriteLine($"{day}曜日: 資源ごみ");
        break;
    default:
        Console.WriteLine($"{day}曜日: 収集なし");
        break;
}

day = "水";

switch (day)
{
    case "火":
    case "木":
        Console.WriteLine($"{day}曜日: 燃えるごみ");
        break;
    case "水":
        Console.WriteLine($"{day}曜日: 資源ごみ");
        break;
    default:
        Console.WriteLine($"{day}曜日: 収集なし");
        break;
}

day = "木";

switch (day)
{
    case "火":
    case "木":
        Console.WriteLine($"{day}曜日: 燃えるごみ");
        break;
    case "水":
        Console.WriteLine($"{day}曜日: 資源ごみ");
        break;
    default:
        Console.WriteLine($"{day}曜日: 収集なし");
        break;
}

day = "日";

switch (day)
{
    case "火":
    case "木":
        Console.WriteLine($"{day}曜日: 燃えるごみ");
        break;
    case "水":
        Console.WriteLine($"{day}曜日: 資源ごみ");
        break;
    default:
        Console.WriteLine($"{day}曜日: 収集なし");
        break;
}
