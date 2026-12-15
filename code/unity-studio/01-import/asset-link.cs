const string expectedId = "A7";
Check("改名前", "Blue.png", "A7");
Check("改名後", "Sea.png", "A7");
Check("受け渡し後", "Sea.png", "B2");

void Check(string step, string file, string id)
{
    string result = id == expectedId ? "模様あり" : "参照先なし";
    Console.WriteLine($"{step} {file} → {result}");
}
