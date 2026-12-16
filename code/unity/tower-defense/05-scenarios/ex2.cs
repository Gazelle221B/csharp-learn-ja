// 種類、出す数、次に進むまでの間隔です。
SpawnSequence[] sequences =
{
    new SpawnSequence { Type = "小", Amount = 2, Cooldown = 0.5f },
    new SpawnSequence { Type = "中", Amount = 3, Cooldown = 0.25f },
    new SpawnSequence { Type = "大", Amount = 1, Cooldown = 0.75f },
};

Console.WriteLine("小の列だけを進める");
SpawnState small = Begin(sequences[0]);
foreach (float deltaTime in new[] { 0f, 0.25f, 0.25f, 0.25f, 0.25f })
{
    List<string> spawned = new List<string>();
    float result = Progress(ref small, deltaTime, spawned);
    Console.WriteLine(FormattableString.Invariant(
        $"{deltaTime:F2} 秒進む: {Names(spawned)}"));
    Console.WriteLine(FormattableString.Invariant(
        $"  返した値 {NormalizeZero(result):F2}"));
}

Console.WriteLine("波を進める");
int index = 0;
SpawnState current = Begin(sequences[0]);
float time = 0f;
// 最後の 0.5 秒は、波が終わった後の更新
foreach (float deltaTime in
    new[] { 0.25f, 0.25f, 0.5f, 0.5f, 0.875f, 0.25f, 0.5f })
{
    List<string> spawned = new List<string>();
    float rest = ProgressWave(deltaTime, spawned);
    time += deltaTime;
    Console.WriteLine(FormattableString.Invariant(
        $"{time:F3} 秒まで: {Names(spawned)}"));
    if (rest >= 0f)
        Console.WriteLine(FormattableString.Invariant(
            $"波の終わり、余り {NormalizeZero(rest):F3}"));
}

// 初めからやり直し、三つの列を一度の更新で続けて進める
Console.WriteLine("新しい波を 2 秒進める");
index = 0;
current = Begin(sequences[0]);
List<string> together = new List<string>();
float togetherRest = ProgressWave(2f, together);
Console.WriteLine(Names(together));
Console.WriteLine(FormattableString.Invariant(
    $"  返した値 {NormalizeZero(togetherRest):F3}"));

// もう一度やり直し、最後の待ち時間がちょうど終わるまで進める
Console.WriteLine("新しい波を 2.5 秒進める");
index = 0;
current = Begin(sequences[0]);
List<string> whole = new List<string>();
float wholeRest = ProgressWave(2.5f, whole);
Console.WriteLine(Names(whole));
Console.WriteLine(FormattableString.Invariant(
    $"  返した値 {NormalizeZero(wholeRest):F3}"));

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

static string Names(List<string> spawned) =>
    spawned.Count == 0 ? "なし" : string.Join(" ", spawned);

// 呼び出した側の state を進めるので、ref を付けて受け取る
static float Progress(
    ref SpawnState state, float deltaTime, List<string> spawned)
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
    // もう終わっていたら、渡された時間は全部余る
    if (index >= sequences.Length) return deltaTime;

    float rest = Progress(ref current, deltaTime, spawned);
    while (rest >= 0f)
    {
        index++;
        if (index >= sequences.Length) return rest;
        current = Begin(sequences[index]);
        rest = Progress(ref current, rest, spawned);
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
struct SpawnState
{
    public SpawnSequence Sequence;
    public int Count;
    public float Waited;
}
