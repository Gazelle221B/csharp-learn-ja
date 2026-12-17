int[] scores = { 70, 85, 60, 92 };

for (int i = 0; i < scores.Length; i++)
{
    scores[i] += 5;
}

Console.WriteLine(string.Join(" ", scores));
