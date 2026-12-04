File.WriteAllText("lecture-notes.txt", "机を並べる\n花を飾る\n");
string[] lines = File.ReadAllLines("lecture-notes.txt");
Console.WriteLine($"準備: {lines.Length} 件");
foreach (string line in lines)
{
    Console.WriteLine(line);
}
