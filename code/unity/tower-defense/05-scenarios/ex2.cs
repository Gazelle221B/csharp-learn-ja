// 種類、出す数、次に進むまでの間隔です。
SpawnSequence[] sequences =
{
    new SpawnSequence { Type = "小", Amount = 2, Cooldown = 0.5f },
    new SpawnSequence { Type = "中", Amount = 3, Cooldown = 0.25f },
    new SpawnSequence { Type = "大", Amount = 1, Cooldown = 0.75f },
};
int index = 0;
SpawnState current = Begin(sequences[0]);

float time = 0f;
foreach (float deltaTime in new[] { 0.25f, 0.25f, 0.375f, 0.5f, 1f, 0.25f })
{
    List<string> spawned = new List<string>();
    float rest = ProgressWave(deltaTime, spawned);
    time += deltaTime;
    string names = spawned.Count == 0 ? "なし" : string.Join(" ", spawned);
    Console.WriteLine(
        FormattableString.Invariant($"{time:F3} 秒まで: {names}"));
    if (rest >= 0f)
        Console.WriteLine(FormattableString.Invariant(
            $"波の終わり、余り {rest:F3}"));
}

static float Progress(
    SpawnState state, float deltaTime, List<string> spawned)
{
    SpawnSequence sequence = state.Sequence;
    state.Waited += deltaTime;
    while (state.Waited >= sequence.Cooldown)
    {
        state.Waited -= sequence.Cooldown;
        // 最後の一体の後も待ち終えたので、残りは次の列のもの
        if (state.Count >= sequence.Amount) return state.Waited;
        state.Count++;
        spawned.Add(sequence.Type);
    }
    return -1f;
}

// 波を進める。列が終わったら、余りの時間で次の列を始める
float ProgressWave(float deltaTime, List<string> spawned)
{
    float rest = Progress(current, deltaTime, spawned);
    while (rest >= 0f)
    {
        index++;
        if (index >= sequences.Length) return rest;
        current = Begin(sequences[index]);
        rest = Progress(current, rest, spawned);
    }
    return -1f;
}

static SpawnState Begin(SpawnSequence sequence) =>
    new SpawnState { Sequence = sequence, Waited = sequence.Cooldown };

// 遊んでいる間に変わらない設定
class SpawnSequence
{
    public string Type = "";
    public int Amount;
    public float Cooldown;
}

// どこまで進んだかの記録
class SpawnState
{
    public SpawnSequence Sequence = new SpawnSequence();
    public int Count;
    public float Waited;
}
