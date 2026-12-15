decimal[] input = [0.8m, 0.4m];
decimal[] weights = [2m, -1m];
decimal score = 0.1m;
for (int i = 0; i < input.Length; i++)
{
    score += input[i] * weights[i];
    Console.WriteLine(FormattableString.Invariant($"途中 {score}"));
}
