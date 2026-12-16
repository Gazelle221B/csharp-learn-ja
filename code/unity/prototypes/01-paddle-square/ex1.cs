// 中央から壁の内側まで 10、球の中心から端まで 0.5 です。
float arenaExtents = 10f;
float ballExtents = 0.5f;

// 壁に触れるのは球の端なので、半幅の分だけ手前になる
float boundary = arenaExtents - ballExtents;
Console.WriteLine(FormattableString.Invariant($"右の境界 {boundary:F1}"));

Check(new Ball { X = 10.2f, SpeedX = 8f });
Check(new Ball { X = -9.9f, SpeedX = -6f });
Check(new Ball { X = 9.7f, SpeedX = 2f });
Check(new Ball { X = 9.5f, SpeedX = 4f });
Check(new Ball { X = -3.2f, SpeedX = -5f });

void Check(Ball ball)
{
    float before = ball.X;
    if (ball.X < -boundary) BounceX(ball, -boundary);
    else if (ball.X > boundary) BounceX(ball, boundary);
    Console.WriteLine(FormattableString.Invariant(
        $"{before:F1} → {ball.X:F1} 速さ {ball.SpeedX:F1}"));
}

static void BounceX(Ball ball, float boundary)
{
    // 行き過ぎた分を内側へ折り返す。左の壁でも同じ式でよい
    ball.X = 2f * boundary - ball.X;
    ball.SpeedX = -ball.SpeedX;
}

class Ball
{
    public float X, SpeedX;
}
