using System.Text.Json;
using System.Text.Json.Serialization;

var slip = new PackingSlip("B2", 3);
Console.WriteLine(JsonSerializer.Serialize(slip, PackingJson.Default.PackingSlip));

record PackingSlip(string Shelf, int Boxes);

[JsonSerializable(typeof(PackingSlip))]
partial class PackingJson : JsonSerializerContext
{
}
