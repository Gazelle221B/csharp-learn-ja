const float Deg2Rad = MathF.PI / 180f;
ShowGround(40f);
ShowGround(20f);
ShowGround(0f);

static void ShowGround(float maxGroundAngle)
{
    // 法線の Y がこの値より小さい面は、上限より急な面
    float minGroundDotProduct = MathF.Cos(maxGroundAngle * Deg2Rad);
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
    return normalY >= minGroundDotProduct;
}

static string Mark(bool isGround) => isGround ? "○" : "×";
