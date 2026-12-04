string material = "紙";
string desk = material switch
{
    "紙" => "折り紙の机",
    "ひも" => "結び飾りの机",
    _ => "相談カウンター"
};
Console.WriteLine(desk);
