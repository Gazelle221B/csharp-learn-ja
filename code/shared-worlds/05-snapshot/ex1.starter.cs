using System.Text;

string full = "8|青|3|水の音";
string edit = "7|8|3";
foreach (int count in new[] { 1, 3, 5 })
{
    int a = Encoding.UTF8.GetByteCount(full);
    int b = Encoding.UTF8.GetByteCount(edit);
    // TODO: 毎回全体を渡す合計から、初回だけ全体を渡す合計を引く
    int saved = 0;
    Console.WriteLine($"{count}回で {saved} バイト節約");
}
