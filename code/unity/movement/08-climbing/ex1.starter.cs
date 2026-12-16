const float Deg2Rad = MathF.PI / 180f;
const float maxClimbAngle = 140f;
const int stairs = 9;
const int unclimbable = 11;
const int lastLayer = 31;
// Unclimbable(11)だけを外した札
int climbMask = ~(1 << unclimbable);

// TODO: 登れる角度の上限から、内積の下限を求める
float minClimbDotProduct = 1f;
Console.WriteLine(FormattableString.Invariant(
    $"内積の下限 {minClimbDotProduct:F2}"));

// 上向きと法線の内積、レイヤー、ボタンを押しているかの順です。
ShowClimb("垂直な壁", 0f, 0, true);
ShowClimb("床に数えない急な坂", 0.5f, 0, true);
ShowClimb("張り出した壁", -0.5f, 0, true);
ShowClimb("ちょうど上限の壁", minClimbDotProduct, 0, true);
ShowClimb("上限を超えた張り出し", -0.9f, 0, true);
ShowClimb("天井", -1f, 0, true);
ShowClimb("階段の札の壁", 0f, stairs, true);
ShowClimb("最後の札の壁", 0f, lastLayer, true);
ShowClimb("登れない札の壁", 0f, unclimbable, true);
ShowClimb("ボタンを離した壁", 0f, 0, false);

void ShowClimb(string name, float upDot, int layer, bool desiresClimbing)
{
    // TODO: ボタン、角度、レイヤーの 3 つがそろったときだけ true にする
    bool canClimb = false;
    string mark = canClimb ? "○" : "×";
    Console.WriteLine($"{name} {mark}");
}
