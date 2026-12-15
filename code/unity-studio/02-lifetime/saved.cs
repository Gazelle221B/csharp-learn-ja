int inCode = 3;                   // スクリプトに書いた最初の値
var oldSign = new Sign(inCode);   // 部品を付けると、値が保存される

inCode = 5;                       // 後からスクリプトの数字を直した
var newSign = new Sign(inCode);
Console.WriteLine($"前からある看板 {oldSign.Saved}");
Console.WriteLine($"新しく付けた看板 {newSign.Saved}");

oldSign.Play();
oldSign.Running = 1;
Console.WriteLine($"実行中 {oldSign.Running}");
oldSign.Stop();
Console.WriteLine($"止めた後 {oldSign.Running}");

class Sign(int first)
{
    public int Saved = first;
    public int Running = first;
    public void Play() => Running = Saved;
    public void Stop() => Running = Saved;
}
