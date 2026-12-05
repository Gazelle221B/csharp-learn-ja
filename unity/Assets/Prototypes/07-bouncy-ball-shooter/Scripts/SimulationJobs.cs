using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;

namespace CSharpLearn.Prototypes.BouncyBallShooter
{
    [BurstCompile]
    public struct UpdateBallsJob : IJobFor
    {
        public NativeList<BallState> Balls;
        public Area2D Area;
        public float DeltaTime;

        public void Execute(int i)
        {
            BallState ball = Balls[i];
            if (math.lengthsq(ball.Velocity) > 12.5f * 12.5f)
                ball.Velocity = math.normalize(ball.Velocity) * 12.5f;
            ball.Position = Area.Wrap(ball.Position + ball.Velocity * DeltaTime);
            ball.Radius = math.min(ball.TargetRadius, ball.Radius + DeltaTime);
            Balls[i] = ball;
        }
    }

    [BurstCompile]
    public struct UpdateBulletsJob : IJobFor
    {
        public NativeList<BulletState> Bullets;
        public Area2D Area;
        public float DeltaTime;

        public void Execute(int i)
        {
            BulletState bullet = Bullets[i];
            bullet.TimeRemaining -= DeltaTime;
            bullet.Position = Area.Wrap(bullet.Position + bullet.Velocity * DeltaTime);
            Bullets[i] = bullet;
        }
    }

    [BurstCompile]
    public struct BounceBallsJob : IJob
    {
        public NativeList<BallState> Balls;
        public Area2D Area;
        public float DeltaTime;

        public void Execute()
        {
            for (int i = 0; i < Balls.Length; i++)
            {
                BallState a = Balls[i];
                if (!a.Alive) continue;
                for (int j = i + 1; j < Balls.Length; j++)
                {
                    BallState b = Balls[j];
                    if (!b.Alive) continue;
                    float2 p = Area.Wrap(b.Position - a.Position);
                    float radius = a.Radius + b.Radius;
                    if (math.lengthsq(p) >= radius * radius) continue;
                    float2 change = (2f / (a.Mass + b.Mass)) *
                        (1f - radius * math.rsqrt(math.max(math.lengthsq(p), 0.0001f))) *
                        100f * DeltaTime * p;
                    a.Velocity += b.Mass * change;
                    b.Velocity -= a.Mass * change;
                    Balls[i] = a;
                    Balls[j] = b;
                }
            }
        }
    }

    [BurstCompile]
    public struct HitJob : IJob
    {
        public NativeList<BallState> Balls;
        public NativeList<BulletState> Bullets;
        public NativeReference<int> Health, Score;
        public Area2D Area;
        public float2 PlayerPosition;

        public void Execute()
        {
            // 分裂して追加した球も、原文と同じくこの更新内で調べます。
            for (int i = 0; i < Balls.Length; i++)
            {
                BallState ball = Balls[i];
                if (!ball.Alive) continue;
                bool hit = false;
                for (int j = 0; j < Bullets.Length; j++)
                {
                    BulletState bullet = Bullets[j];
                    if (!bullet.Alive || !CheckHit(ball, bullet.Position, 0.15f)) continue;
                    bullet.TimeRemaining = 0f;
                    bullet.Exploded = true;
                    Bullets[j] = bullet;
                    hit = true;
                    break;
                }
                if (!hit && Health.Value > 0 && CheckHit(ball, PlayerPosition, 0.5f))
                {
                    Health.Value -= 1;
                    hit = true;
                }
                if (!hit) continue;
                ball.Alive = false;
                Balls[i] = ball;
                Score.Value += 1;
            }
        }

        bool CheckHit(BallState ball, float2 position, float radius)
        {
            float2 p = Area.Wrap(position - ball.Position);
            float sum = ball.Radius + radius;
            // 原文の最終コードの命中範囲を保ちます。球同士の反発とは異なります。
            if (math.lengthsq(p) >= sum) return false;
            if (ball.Stage > 0)
            {
                float2 direction = p * math.rsqrt(math.max(math.lengthsq(p), 0.0001f));
                float2 displacement = 0.6f * ball.Radius * new float2(direction.y, -direction.x);
                ball.Velocity -= direction * 2f / ball.Mass;
                ball.Stage -= 1;
                ball.Radius = ball.TargetRadius = BallState.StageRadius(ball.Stage);
                ball.Mass = BallState.StageMass(ball.Stage);
                float2 origin = ball.Position;
                ball.Position = origin + displacement;
                Balls.Add(ball);
                ball.Position = origin - displacement;
                Balls.Add(ball);
            }
            return true;
        }
    }

    [BurstCompile]
    public struct VerifySpawnJob : IJob
    {
        [ReadOnly] public NativeList<BallState> Balls;
        public NativeReference<bool> Success;
        public Area2D Area;
        public float2 Position, AvoidPosition;

        public void Execute()
        {
            Success.Value = false;
            if (math.lengthsq(Area.Wrap(Position - AvoidPosition)) <= 9f) return;
            for (int i = 0; i < Balls.Length; i++)
            {
                BallState ball = Balls[i];
                float radius = 1f + ball.Radius;
                if (ball.Alive && math.lengthsq(Area.Wrap(Position - ball.Position)) <= radius * radius) return;
            }
            Success.Value = true;
        }
    }
}
