using NUnit.Framework;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using B = CSharpLearn.Prototypes.BouncyBallShooter;

namespace UnityVerify
{
    public sealed class BouncyBallShooterTests
    {
        [Test]
        public void PT07_端をまたいだ座標と差を同じ幅だけ戻す()
        {
            var area = new B.Area2D { Extents = new float2(5f, 4f) };
            Assert.That(area.Wrap(new float2(5.2f, -4.3f)).x, Is.EqualTo(-4.8f).Within(0.00001f));
            Assert.That(area.Wrap(new float2(5.2f, -4.3f)).y, Is.EqualTo(3.7f).Within(0.00001f));
            Assert.That(area.Wrap(new float2(-4.8f, 0f) - new float2(4.8f, 0f)).x,
                Is.EqualTo(0.4f).Within(0.00001f));
            Assert.That(area.Wrap(new float2(5f, 4f)), Is.EqualTo(new float2(5f, 4f)));
        }

        [Test]
        public void PT07_重なり〇二の同じ重さの球を左右へ〇二ずつ加速する()
        {
            using var balls = new NativeList<B.BallState>(Allocator.TempJob);
            balls.Add(B.BallState.Create(float2.zero, float2.zero, 0));
            balls.Add(B.BallState.Create(new float2(0.8f, 0f), float2.zero, 0));
            new B.BounceBallsJob { Balls = balls, Area = new B.Area2D { Extents = 10f }, DeltaTime = 0.01f }.Schedule().Complete();
            Assert.That(balls[0].Velocity.x, Is.EqualTo(-0.2f).Within(0.00001f));
            Assert.That(balls[1].Velocity.x, Is.EqualTo(0.2f).Within(0.00001f));
            Assert.That(balls[0].Velocity.y, Is.Zero);
        }

        [Test]
        public void PT07_原文の命中境界で〇八は命中し〇八一は外れる()
        {
            using var balls = new NativeList<B.BallState>(Allocator.TempJob);
            using var bullets = new NativeList<B.BulletState>(Allocator.TempJob);
            using var health = new NativeReference<int>(Allocator.TempJob);
            using var score = new NativeReference<int>(Allocator.TempJob);
            balls.Add(B.BallState.Create(float2.zero, float2.zero, 0));
            bullets.Add(new B.BulletState { Position = new float2(0.81f, 0f), TimeRemaining = 1f });
            var hit = new B.HitJob { Balls = balls, Bullets = bullets, Health = health, Score = score,
                Area = new B.Area2D { Extents = 10f } };
            hit.Schedule().Complete();
            Assert.That(score.Value, Is.Zero);
            Assert.That(bullets[0].Alive, Is.True);
            B.BulletState bullet = bullets[0];
            bullet.Position.x = 0.8f;
            var mutableBullets = bullets;
            mutableBullets[0] = bullet;
            hit.Schedule().Complete();
            Assert.That(score.Value, Is.EqualTo(1));
            Assert.That(balls[0].Alive, Is.False);
            Assert.That(bullets[0].Exploded, Is.True);
        }

        [Test]
        public void PT07_大球への一発が一点と半分の重さの二片を作る()
        {
            using var balls = new NativeList<B.BallState>(8, Allocator.TempJob);
            using var bullets = new NativeList<B.BulletState>(Allocator.TempJob);
            using var health = new NativeReference<int>(Allocator.TempJob);
            using var score = new NativeReference<int>(Allocator.TempJob);
            balls.Add(B.BallState.Create(float2.zero, float2.zero, 2, 2));
            bullets.Add(new B.BulletState { Position = new float2(1f, 0f), TimeRemaining = 1f });
            new B.HitJob { Balls = balls, Bullets = bullets, Health = health, Score = score,
                Area = new B.Area2D { Extents = 10f } }.Schedule().Complete();
            Assert.That(score.Value, Is.EqualTo(1));
            Assert.That(balls.Length, Is.EqualTo(3));
            Assert.That(balls[0].Alive, Is.False);
            Assert.That(balls[1].Stage, Is.EqualTo(1));
            Assert.That(balls[1].Mass, Is.EqualTo(0.5f));
            Assert.That(balls[1].Radius, Is.EqualTo(math.sqrt(0.5f)).Within(0.00001f));
            Assert.That(balls[1].Position.y, Is.EqualTo(-0.6f).Within(0.00001f));
            Assert.That(balls[2].Position.y, Is.EqualTo(0.6f).Within(0.00001f));
            Assert.That(balls[1].Velocity.x, Is.EqualTo(-2f));
            Assert.That(balls[2].Type, Is.EqualTo(2));
            Assert.That(health.Value, Is.Zero);
        }

        [Test]
        public void PT07_出現はプレイヤーから三以上離れ既存球の境界も避ける()
        {
            using var balls = new NativeList<B.BallState>(Allocator.TempJob);
            using var success = new NativeReference<bool>(Allocator.TempJob);
            var verify = new B.VerifySpawnJob { Balls = balls, Success = success,
                Area = new B.Area2D { Extents = 10f }, Position = new float2(3f, 0f) };
            verify.Schedule().Complete();
            Assert.That(success.Value, Is.False);
            verify.Position.x = 3.001f;
            verify.Schedule().Complete();
            Assert.That(success.Value, Is.True);
            balls.Add(B.BallState.Create(new float2(4.5f, 0f), float2.zero, 0));
            verify.Position.x = 3f;
            verify.AvoidPosition = new float2(-4f, 0f);
            verify.Schedule().Complete();
            Assert.That(success.Value, Is.False);
            verify.Position.x = 2.999f;
            verify.Schedule().Complete();
            Assert.That(success.Value, Is.True);
        }

        [Test]
        public void PT07_十回の接触で終了し再開は体力得点球弾を初期化する()
        {
            var root = new GameObject("Bouncy reset test");
            try
            {
                var game = root.AddComponent<B.Game>();
                game.enabled = false;
                game.ReadInput = false;
                game.StartNewGame();
                for (int i = 0; i < 10; i++) game.AddBall(new float2(0.9f, 0f), float2.zero, 0);
                game.SimulateStep(0.01f);
                game.Advance(0f);
                Assert.That(game.Health, Is.Zero);
                Assert.That(game.DisplayScore, Is.EqualTo(10));
                Assert.That(game.IsPlaying, Is.False);
                game.StartNewGame();
                Assert.That(game.Health, Is.EqualTo(10));
                Assert.That(game.Score, Is.Zero);
                Assert.That(game.Balls.Length, Is.Zero);
                Assert.That(game.Bullets.Length, Is.Zero);
                Assert.That(game.IsPlaying, Is.True);
                for (int i = 0; i < 402; i++) game.SimulateStep(0.01f);
                float2 first = game.Balls[0].Position;
                game.StartNewGame();
                for (int i = 0; i < 402; i++) game.SimulateStep(0.01f);
                Assert.That(game.Balls[0].Position, Is.EqualTo(first));
            }
            finally { Object.DestroyImmediate(root); }
        }
    }
}
