decimal[] inputs = [0.2m, 0.6m, 0.9m];
decimal[] weights = [1m, 2m, -1m];
decimal score = -0.1m;
for (int i = 0; i < inputs.Length; i++)
{
    score += inputs[i] * weights[i];
}
Console.WriteLine(FormattableString.Invariant($"得点 {score}"));
