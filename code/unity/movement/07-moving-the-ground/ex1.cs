// 見やすいように、物理の 1 回分を 0.25 秒として計算します。
const float fixedDeltaTime = 0.25f;

// 床の前の位置、今の位置、球の速度の順です(右が正)。
ShowRelative("床と同じ速さ", 1f, 1.5f, 2f);
ShowRelative("床より速く歩く", 1f, 1.5f, 5f);
ShowRelative("右へ動く床で止まる", 1f, 1.5f, 0f);
ShowRelative("右へ動く床で左へ歩く", 1f, 1.5f, -3f);
ShowRelative("左へ動く床で止まる", 3f, 2f, 0f);

static void ShowRelative(
    string name, float before, float now, float velocity)
{
    // 動いた距離 ÷ かかった時間
    float connectionVelocity = (now - before) / fixedDeltaTime;
    float relativeVelocity = velocity - connectionVelocity;
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $"床 {connectionVelocity:F1}、差 {relativeVelocity:F1}"));
}
