Show(["map", "treasure", "key"]);
Show(["compass", "sea"]);
Show(["log", "boat", "anchor"]);
Show(["sun", "sky", "by"]);
Show(["a", "treasure", "boat"]);
Show(["treasure", "a", "boat"]);
Show(["map", "boat", "ship"]);

void Show(string[] words)
{
    var result = FindLongest(words);
    Console.WriteLine($"{result.Word}: {result.Length} 文字");
}

(string Word, int Length) FindLongest(string[] words)
{
    string longest = words[0];
    foreach (string word in words)
    {
        if (word.Length > longest.Length)
        {
            longest = word;
        }
    }
    return (longest, longest.Length);
}
