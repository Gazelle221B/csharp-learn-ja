// 届いた順の文字列。行の区切りは \n で、どこで分かれるかは決まっていない
string[] chunks = ["ab", "c\nd", "e\n\nf"];
string pending = "";
foreach (string chunk in chunks)
{
    pending += chunk;
    int end = pending.IndexOf('\n');
    while (end >= 0)
    {
        Console.WriteLine($"行: [{pending.Substring(0, end)}]");
        pending = pending.Substring(end + 1);
        end = pending.IndexOf('\n');
    }
}
Console.WriteLine($"残り: [{pending}]");
