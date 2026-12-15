using System.Text;

string text = "Aあ🍣";
foreach (Rune r in text.EnumerateRunes())
{
    // Value は、その文字に決められた番号
    Console.WriteLine(
        $"{r}  U+{r.Value:X4}  char {r.Utf16SequenceLength} 個");
}

// 🍣 は 2 個の char に分けて保存されている
Console.WriteLine($"{(int)text[2]:X4} {(int)text[3]:X4}");
