using System.Text;

byte[] data = { 6, 1, 4, 2, 233, 157, 146, 4, 2, 6, 1, 65 };
for (int cut = 0; cut <= data.Length; cut++)
{
    var pending = new List<byte>();
    var shown = new List<string>();
    foreach (byte[] piece in new[] { data[..cut], data[cut..] })
    {
        pending.AddRange(piece);
        while (pending.Count > 0)
        {
            int n = pending[0];
            if (n < 3) throw new FormatException();
            if (pending.Count < 1 + n) break;
            if (pending[1] == 1 || pending[1] == 2)
            {
                byte[] body = pending.GetRange(4, n - 3).ToArray();
                shown.Add(Encoding.UTF8.GetString(body));
            }
            pending.RemoveRange(0, 1 + n);
        }
    }
    Console.WriteLine($"{cut} → {string.Join("/", shown)} 残り{pending.Count}");
}
