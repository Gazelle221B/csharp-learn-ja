// パドルの中心 X と半幅です。top は上側の自動パドルです。
Paddle wide = new Paddle { X = 0f, Extents = 4f };
Paddle right = new Paddle { X = 2f, Extents = 2.5f };
Paddle left = new Paddle { X = -1f, Extents = 1f };
Paddle top = new Paddle { X = -2f, Extents = 3.5f };

// 1 フレーム進めた後の、境界を越えた球です。
// Ball に渡すのは、X、Y、横の速さ、縦の速さです。
Play(1, wide, -9.5f, new Ball(2.4f, -10f, 8f, -10f));
Play(2, right, -9.5f, new Ball(5.25f, -10.125f, 4f, -10f));
Play(3, left, -9.5f, new Ball(-2.125f, -10.125f, 6f, -10f));
Play(4, top, 9.5f, new Ball(-3.375f, 10.125f, -6f, 10f));
Play(5, right, -9.5f, new Ball(4.75f, -10.125f, -8f, -10f));
Play(6, wide, -9.5f, new Ball(5f, -10.125f, 12f, -10f));
Play(7, left, -9.5f, new Ball(-3f, -10.125f, 4f, -10f));

static void Play(int number, Paddle paddle, float boundary, Ball ball)
{
    string result = BounceY(ball, paddle, boundary) ? "命中" : "外れ";
    Console.WriteLine(FormattableString.Invariant(
        $"{number} {result} X {ball.X:F2} 速さ {ball.SpeedX:F2}"));
}

static bool BounceY(Ball ball, Paddle paddle, float boundary)
{
    float ballExtents = 0.5f;
    float maxXSpeed = 20f;
    // 縦の行き過ぎから、触れた瞬間が何秒前かを求める
    float elapsed = (ball.Y - boundary) / ball.SpeedY;
    float bounceX = ball.X - ball.SpeedX * elapsed;

    float factor = (bounceX - paddle.X) / (paddle.Extents + ballExtents);
    bool hit = -1f <= factor && factor <= 1f;
    if (hit)
    {
        ball.SpeedX = maxXSpeed * factor;
        // 触れた後の残り時間は、新しい速さで進む
        ball.X = bounceX + ball.SpeedX * elapsed;
    }

    // 縦は、命中でも外れでも折り返す
    ball.Y = 2f * boundary - ball.Y;
    ball.SpeedY = -ball.SpeedY;
    return hit;
}

class Ball
{
    public float X, Y, SpeedX, SpeedY;

    public Ball(float x, float y, float speedX, float speedY)
    {
        X = x;
        Y = y;
        SpeedX = speedX;
        SpeedY = speedY;
    }
}

class Paddle
{
    public float X, Extents;
}
