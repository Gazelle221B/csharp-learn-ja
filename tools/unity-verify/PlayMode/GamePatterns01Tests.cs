using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using GP01 = CSharpLearn.GamePatterns.GameLoop;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第1回(ゲームループ)のテストです。
    // Time.captureDeltaTime で 1 フレームのゲーム時間を固定し、フレームを進めた後の回数と位置を確かめます。
    public sealed class GamePatterns01Tests
    {
        GameObject root;
        float previousCapture, previousFixed;

        [SetUp] public void SetUp()
        {
            previousCapture = Time.captureDeltaTime;
            previousFixed = Time.fixedDeltaTime;
            Time.fixedDeltaTime = 0.02f;
        }

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
            Time.captureDeltaTime = previousCapture;
            Time.fixedDeltaTime = previousFixed;
        }

        GP01.RailRobot NewRobot(float speed)
        {
            root = new GameObject("Game Loop test");
            var scene = root.AddComponent<GP01.GamePatterns01Scene>();
            scene.Robot.Speed = speed;
            return scene.Robot;
        }

        // frames フレーム進めて、その間に増えた Update と FixedUpdate の回数、進んだ距離を返します。
        static IEnumerator Advance(GP01.RailRobot robot, int frames, int[] counts, float[] moved)
        {
            yield return null; // 作った直後のフレームを数えないように、1 フレーム待ちます。
            int frames0 = robot.Frames, steps0 = robot.FixedSteps;
            float position0 = robot.Position;
            for (int i = 0; i < frames; i++) yield return null;
            counts[0] = robot.Frames - frames0;
            counts[1] = robot.FixedSteps - steps0;
            moved[0] = robot.Position - position0;
        }

        [UnityTest] public IEnumerator GP01_遅いフレームでは1フレームに何回も進める()
        {
            Time.captureDeltaTime = 0.1f;
            GP01.RailRobot robot = NewRobot(2f);
            var counts = new int[2];
            var moved = new float[1];
            yield return Advance(robot, 10, counts, moved);
            TestContext.Out.WriteLine($"[measure] GP01 slow frames={counts[0]} fixed={counts[1]} moved={moved[0]:F4}");
            Assert.That(counts[0], Is.EqualTo(10), "Update は 1 フレームに 1 回です。");
            Assert.That(counts[1], Is.InRange(49, 51), "0.1 秒のフレームでは、0.02 秒の刻みが 1 フレームに 5 回ずつ来るはずです。");
        }

        [UnityTest] public IEnumerator GP01_速いフレームでは数フレームに1回だけ進める()
        {
            Time.captureDeltaTime = 0.01f;
            GP01.RailRobot robot = NewRobot(2f);
            var counts = new int[2];
            var moved = new float[1];
            yield return Advance(robot, 20, counts, moved);
            TestContext.Out.WriteLine($"[measure] GP01 fast frames={counts[0]} fixed={counts[1]} moved={moved[0]:F4}");
            Assert.That(counts[0], Is.EqualTo(20));
            Assert.That(counts[1], Is.InRange(9, 11), "0.01 秒のフレームでは、0.02 秒の刻みは 2 フレームに 1 回です。");
        }

        [UnityTest] public IEnumerator GP01_フレームの速さが違っても同じ時間で同じ距離を進む()
        {
            Time.captureDeltaTime = 0.1f;
            GP01.RailRobot slow = NewRobot(2f);
            var counts = new int[2];
            var slowMoved = new float[1];
            yield return Advance(slow, 10, counts, slowMoved);
            Object.Destroy(root);
            yield return null;

            Time.captureDeltaTime = 0.01f;
            GP01.RailRobot fast = NewRobot(2f);
            var fastMoved = new float[1];
            yield return Advance(fast, 100, counts, fastMoved);
            TestContext.Out.WriteLine($"[measure] GP01 one-second slow={slowMoved[0]:F4} fast={fastMoved[0]:F4}");
            Assert.That(slowMoved[0], Is.EqualTo(2f).Within(0.05f), "1 秒で速さ 2 の距離を進むはずです。");
            Assert.That(fastMoved[0], Is.EqualTo(slowMoved[0]).Within(2f * 0.02f + 0.001f), "フレームの速さが違っても、差は刻み 1 つ分以内のはずです。");
        }

        [UnityTest] public IEnumerator GP01_止めると刻みは来ても位置は変わらない()
        {
            Time.captureDeltaTime = 0.05f;
            GP01.RailRobot robot = NewRobot(2f);
            robot.Running = false;
            var counts = new int[2];
            var moved = new float[1];
            yield return Advance(robot, 6, counts, moved);
            Assert.That(counts[1], Is.GreaterThan(0), "止めていても FixedUpdate は呼ばれます。");
            Assert.That(moved[0], Is.EqualTo(0f));
        }

        [UnityTest] public IEnumerator GP01_描く位置は進めた位置と同じで印も残る()
        {
            Time.captureDeltaTime = 0.05f;
            GP01.RailRobot robot = NewRobot(3f);
            for (int i = 0; i < 8; i++) yield return null;
            var scene = root.GetComponent<GP01.GamePatterns01Scene>();
            Assert.That(robot.transform.localPosition.x, Is.EqualTo(robot.Position).Within(1e-5f), "Update で、FixedUpdate が進めた位置に置き直します。");
            Assert.That(robot.Position, Is.GreaterThan(0f));
            Assert.That(scene.StepMarks, Is.EqualTo(robot.FixedSteps), "進めた回数だけ緑の点があるはずです。");
            Assert.That(scene.DrawMarks, Is.EqualTo(robot.Frames), "描いた回数だけ青い線があるはずです。");
        }
    }

    // Space キーで止めたり動かしたりできることを、Input System の試験用キーボードで確かめます。
    public sealed class GamePatterns01InputTests : InputTestFixture
    {
        GameObject root;

        [TearDown]
        public override void TearDown()
        {
            if (root != null) Object.DestroyImmediate(root);
            base.TearDown();
        }

        [UnityTest] public IEnumerator GP01_Spaceキーで止めて動かせる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Game Loop input test");
            GP01.RailRobot robot = root.AddComponent<GP01.GamePatterns01Scene>().Robot;
            yield return null;
            Assert.That(robot.Running, Is.True, "はじめは動いているはずです。");
            Press(keyboard.spaceKey);
            yield return null;
            Release(keyboard.spaceKey);
            Assert.That(robot.Running, Is.False, "Space を押すと止まるはずです。");
            yield return null;
            Press(keyboard.spaceKey);
            yield return null;
            Release(keyboard.spaceKey);
            Assert.That(robot.Running, Is.True, "もう一度押すと動き出すはずです。");
        }
    }
}
