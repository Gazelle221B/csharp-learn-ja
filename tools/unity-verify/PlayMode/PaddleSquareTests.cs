using System.Reflection;
using NUnit.Framework;
using UnityEngine;
using P = CSharpLearn.Prototypes.PaddleSquare;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class PaddleSquareTests
    {
        GameObject root;
        Random.State randomState;

        [SetUp]
        public void SetUp()
        {
            randomState = Random.state;
            root = new GameObject("Paddle Test");
        }

        [TearDown]
        public void TearDown()
        {
            Object.DestroyImmediate(root);
            Random.state = randomState;
        }

        static void Set(object target, string name, object value) =>
            target.GetType().GetField(name, BindingFlags.Instance | BindingFlags.NonPublic).SetValue(target, value);

        [Test]
        public void PT01_パドル端と球の端が触れたら命中し僅かに離れたら外れる()
        {
            var paddle = root.AddComponent<P.Paddle>();
            paddle.StartNewGame();
            Assert.That(paddle.HitBall(4.5f, 0.5f, out float edge), Is.True);
            Assert.That(edge, Is.EqualTo(1f));
            Assert.That(paddle.HitBall(4.501f, 0.5f, out _), Is.False);
            Assert.That(paddle.HitBall(-4.5f, 0.5f, out float left), Is.True);
            Assert.That(left, Is.EqualTo(-1f));
        }

        [Test]
        public void PT01_壁を越えた距離だけ折り返して横速度だけ反転する()
        {
            var ball = root.AddComponent<P.Ball>();
            Set(ball, "position", new Vector2(10.2f, 3f));
            Set(ball, "velocity", new Vector2(8f, -10f));
            ball.BounceX(9.5f);
            Assert.That(ball.Position.x, Is.EqualTo(8.8f).Within(0.00001f));
            Assert.That(ball.Position.y, Is.EqualTo(3f));
            Assert.That(ball.Velocity, Is.EqualTo(new Vector2(-8f, -10f)));
        }

        [Test]
        public void PT01_接触時刻に戻して打点係数から残り時間の横移動をやり直す()
        {
            var game = root.AddComponent<P.Game>();
            game.enabled = false;
            game.StartNewGame();
            Set(game.Ball, "position", new Vector2(1.6f, -9f));
            Set(game.Ball, "velocity", new Vector2(8f, -10f));
            game.Tick(0.1f, 0f);
            // 接触は0.05秒前、X=2。係数2/4.5、新しい速度80/9。
            Assert.That(game.Ball.Position.x, Is.EqualTo(2.4444444f).Within(0.00001f));
            Assert.That(game.Ball.Position.y, Is.EqualTo(-9f).Within(0.00001f));
            Assert.That(game.Ball.Velocity.x, Is.EqualTo(80f / 9f).Within(0.00001f));
            Assert.That(game.Top.Score, Is.EqualTo(0));
        }

        [Test]
        public void PT01_外すと相手が得点し三点で終了し待機後に全得点と幅が戻る()
        {
            var game = root.AddComponent<P.Game>();
            game.enabled = false;
            game.StartNewGame();
            for (int i = 1; i <= 3; i++)
            {
                Set(game.Ball, "position", new Vector2(8f, -9.4f));
                Set(game.Ball, "velocity", new Vector2(0f, -10f));
                game.Tick(0.02f, 0f);
                Assert.That(game.Top.Score, Is.EqualTo(i));
                Assert.That(game.Playing, Is.EqualTo(i < 3));
                Assert.That(game.Ball.gameObject.activeSelf, Is.EqualTo(i < 3));
            }
            Assert.That(game.Top.Extents, Is.EqualTo(3.5f));
            game.Tick(3f, 0f);
            Assert.That(game.Playing, Is.True);
            Assert.That(game.Top.Score, Is.Zero);
            Assert.That(game.Bottom.Score, Is.Zero);
            Assert.That(game.Top.Extents, Is.EqualTo(4f));
            Assert.That(game.Ball.Position, Is.EqualTo(Vector2.zero));
        }

        [Test]
        public void PT01_同じ乱数の種なら開始速度が再現し終了時に球が隠れる()
        {
            var ball = root.AddComponent<P.Ball>();
            Random.InitState(123);
            ball.StartNewGame();
            Vector2 first = ball.Velocity;
            Random.InitState(123);
            ball.StartNewGame();
            Assert.That(ball.Velocity, Is.EqualTo(first));
            Assert.That(first.x, Is.InRange(-2f, 2f));
            Assert.That(first.y, Is.EqualTo(-10f));
            ball.EndGame();
            Assert.That(ball.Position.x, Is.Zero);
            Assert.That(ball.gameObject.activeSelf, Is.False);
        }

        [Test]
        public void PT01_カメラは長い一フレームを分けて元の位置へ収束する()
        {
            root.transform.position = new Vector3(0f, 20f, -19f);
            var camera = root.AddComponent<P.LivelyCamera>();
            camera.enabled = false;
            camera.JostleY();
            camera.Simulate(0.2f);
            Assert.That(root.transform.position.y, Is.GreaterThan(20f));
            for (int i = 0; i < 40; i++) camera.Simulate(0.2f);
            Assert.That(root.transform.position.y, Is.EqualTo(20f).Within(0.001f));
        }
    }
}
