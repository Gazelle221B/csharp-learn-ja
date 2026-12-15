using System.Text;

string full = "8|青|3|水の音";
string edit = "7|8|3";
foreach (int count in new[] { 1, 3, 5 })
{
    int a = Encoding.UTF8.GetByteCount(full);
    int b = Encoding.UTF8.GetByteCount(edit);
    int saved = count * a - (a + (count - 1) * b);
    Console.WriteLine($"{count}回で {saved} バイト節約");
}
