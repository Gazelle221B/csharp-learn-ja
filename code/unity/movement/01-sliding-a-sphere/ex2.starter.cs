// 球の左右の動きだけを、0.25 秒ごとに計算します。
const float maxSpeed = 10f;
const float maxAcceleration = 16f;
const float bounciness = 0.5f;
const float deltaTime = 0.25f;
// allowedArea.xMin と allowedArea.xMax にあたる、左右の端
const float xMin = -4.5f;
const float xMax = 4.5f;

// 左を 2 回、右を 6 回、最後の 2 回はキーを離す
float[] inputs = { -1f, -1f, 1f, 1f, 1f, 1f, 1f, 1f, 0f, 0f };
float positionX = -1.5f;
float velocityX = 0f;

for (int i = 0; i < inputs.Length; i++)
{
    float desiredVelocityX = inputs[i] * maxSpeed;
    // TODO: velocityX を desiredVelocityX へ近付ける
    // TODO: positionX を進める
    // TODO: 左右の端を越えたら端に戻し、速度の向きと大きさを変える


    Console.WriteLine(FormattableString.Invariant(
        $"{i + 1}: 位置 {positionX:F2}、速度 {velocityX:F1}"));
}

// Mathf.MoveTowards と同じ計算。目標を通り越さずに近付ける
static float MoveTowards(float current, float target, float maxDelta)
{
    if (MathF.Abs(target - current) <= maxDelta) return target;
    return current + MathF.Sign(target - current) * maxDelta;
}
