using System.Text.Json;
using System.Text.Json.Serialization.Metadata;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver(),
    RespectNullableAnnotations = true
};

Console.WriteLine(Read("""{"star":"Vega","seats":4}"""));
Console.WriteLine(Read("""{"star":"Vega"}"""));
Console.WriteLine(Read("""{"seats":4}"""));
Console.WriteLine(Read("""{"star":null,"seats":4}"""));
Console.WriteLine(Read("null"));
Console.WriteLine(Read("""{"star":"Vega","seats":0,"guide":"アキ"}"""));

string Read(string json)
{
    // TODO: JsonException が起きたら「受け取れない」を返す
    // TODO: 予約全体が null のときも「受け取れない」を返す
    Booking? booking = JsonSerializer.Deserialize<Booking>(json, options);
    return $"{booking?.Star} {booking?.Seats} 席 案内 {booking?.Guide ?? "未定"}";
}

class Booking
{
    // TODO: Star と Seats は欠けたら困る。Guide は書かれていなくてもよい
    public string Star { get; init; } = "";
    public int Seats { get; init; }
    public string? Guide { get; init; }
}
