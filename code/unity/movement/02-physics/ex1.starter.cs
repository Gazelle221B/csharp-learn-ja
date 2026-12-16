const float Deg2Rad = MathF.PI / 180f;
ShowGround(40f);
ShowGround(20f);
ShowGround(0f);

static void ShowGround(float maxGroundAngle)
{
    // TODO: 角度の上限から、地面とみなす法線の Y の下限を求める
    float minGroundDotProduct = 0f;
    // 水平な床、25 度の坂、垂直な壁、天井の、法線の Y
    string floor = Mark(IsGround(1f, minGroundDotProduct));
    string slope = Mark(IsGround(0.906f, minGroundDotProduct));
    string wall = Mark(IsGround(0f, minGroundDotProduct));
    string ceiling = Mark(IsGround(-1f, minGroundDotProduct));
    Console.WriteLine(FormattableString.Invariant(
        $"上限 {maxGroundAngle:F0} 度、下限 {minGroundDotProduct:F2}"));
    Console.WriteLine($"床 {floor}、坂 {slope}");
    Console.WriteLine($"壁 {wall}、天井 {ceiling}");
}

static bool IsGround(float normalY, float minGroundDotProduct)
{
    // TODO: 法線の Y が下限以上なら true を返す
    return false;
}

static string Mark(bool isGround) => isGround ? "○" : "×";
