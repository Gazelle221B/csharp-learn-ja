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
    try
    {
        Booking? booking = JsonSerializer.Deserialize<Booking>(json, options);
        if (booking is null)
        {
            return "受け取れない";
        }
        return $"{booking.Star} {booking.Seats} 席 案内 {booking.Guide ?? "未定"}";
    }
    catch (JsonException)
    {
        return "受け取れない";
    }
}

class Booking
{
    public required string Star { get; init; }
    public required int Seats { get; init; }
    public string? Guide { get; init; }
}
