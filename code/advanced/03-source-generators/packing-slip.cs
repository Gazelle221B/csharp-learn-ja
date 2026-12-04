using System.Text.Json;
using System.Text.Json.Serialization.Metadata;

var slip = new PackingSlip("B2", 3);
var options = new JsonSerializerOptions
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver()
};
Console.WriteLine(JsonSerializer.Serialize(slip, options));

record PackingSlip(string Shelf, int Boxes);
