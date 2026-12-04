using System.Text;

// 閉じたあとで読み直せるよう、書く範囲を中かっこで区切ります。
using (StreamWriter writer = new StreamWriter("lecture-card.txt", false,
    new UTF8Encoding(false)))
{
    writer.NewLine = "\n";
    writer.WriteLine("お花見係へ");
    writer.WriteLine("紙皿を 2 箱お願いします");
}
Console.Write(File.ReadAllText("lecture-card.txt"));
