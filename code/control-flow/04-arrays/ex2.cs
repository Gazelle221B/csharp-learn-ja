string[] words = { "alpha", "beta", "gamma", "delta", "epsilon" };

for (int i = 1; i <= words.Length; i++)
{
    Console.WriteLine(words[^i]);
}

Console.WriteLine($"全部で {words.Length} 語");
