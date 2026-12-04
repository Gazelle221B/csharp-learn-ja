int[] results = new int[2];
var first = new Thread(() => results[0] = 3 * 3);
var second = new Thread(() => results[1] = 4 * 4);
first.Start();
second.Start();
first.Join();
second.Join();
Console.WriteLine(string.Join(",", results));
