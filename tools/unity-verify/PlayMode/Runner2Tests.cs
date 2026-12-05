using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using R = CSharpLearn.Prototypes.Runner2;

namespace UnityVerify
{
    public class Runner2Tests : InputTestFixture
    {
        GameObject root;
        [SetUp] public void Create() => root = new GameObject("Runner2 test");
        [TearDown] public void Cleanup() => Object.DestroyImmediate(root);

        R.SkylineObject Platform(float center, float half = 50f, float floor = 0f, float ceiling = 100f)
        {
            var item = new GameObject("Platform").AddComponent<R.SkylineObject>();
            item.transform.SetParent(root.transform);
            item.transform.position = new Vector3(center, 0f, 0f);
            item.Extents = half;
            item.Opening = new R.FloatRange(floor, ceiling);
            return item;
        }

        R.Runner Runner(R.SkylineObject floor)
        {
            var runner = new GameObject("Runner").AddComponent<R.Runner>();
            runner.transform.SetParent(root.transform);
            runner.StartNewGame(floor);
            return runner;
        }

        [Test]
        public void PR03_接地した一刻みの距離と加速と高さが図の数値になる()
        {
            var runner = Runner(Platform(0f));
            Assert.That(runner.Run(1f / 120f), Is.True);
            Assert.That(runner.SpeedX, Is.EqualTo(5.016022f).Within(0.00001f));
            Assert.That(runner.Position.x, Is.EqualTo(0.04180018f).Within(0.000001f));
            Assert.That(runner.Position.y, Is.EqualTo(0.5f).Within(0.00001f));
            Assert.That(runner.Grounded, Is.True);
        }

        [Test]
        public void PR03_短押しより長押しで高く跳び空中では加速しない()
        {
            var floor = Platform(0f, 1000f);
            var shortJump = Runner(floor);
            var longJump = Runner(floor);
            var keyboard = InputSystem.AddDevice<Keyboard>();
            var gamepad = InputSystem.AddDevice<Gamepad>();
            using var input = new R.RunnerInput();
            Press(keyboard.spaceKey);
            Assert.That(input.Pressed, Is.True);
            shortJump.StartJumping();
            Release(keyboard.spaceKey);
            Assert.That(input.Released, Is.True);
            shortJump.EndJumping();
            Press(gamepad.buttonSouth);
            Assert.That(input.Pressed, Is.True);
            longJump.StartJumping();
            float shortPeak = 0f, longPeak = 0f;
            for (int i = 0; i < 180; i++)
            {
                shortJump.Run(1f / 120f);
                longJump.Run(1f / 120f);
                shortPeak = Mathf.Max(shortPeak, shortJump.Position.y);
                longPeak = Mathf.Max(longPeak, longJump.Position.y);
                if (i == 10) Assert.That(longJump.SpeedX, Is.EqualTo(5.016022f).Within(0.00001f));
            }
            Assert.That(longPeak, Is.GreaterThan(shortPeak + 3f));
            Assert.That(shortJump.Grounded, Is.True);
            Assert.That(longJump.Grounded, Is.True);
        }

        [Test]
        public void PR03_最後の刻みも上に加速し設定した時間分だけ速度が増える()
        {
            var runner = Runner(Platform(0f));
            const float dt = 0.008f;
            const float remaining = 0.002f;
            runner.JumpDuration = new R.FloatRange(0.1f, 24 * dt + remaining);
            runner.StartJumping();
            float startSpeed = runner.Velocity.y;
            for (int i = 0; i < 24; i++) Assert.That(runner.Run(dt), Is.True);

            float speedBeforeFinalStep = runner.Velocity.y;
            Assert.That(runner.Run(dt), Is.True);
            Assert.That(runner.Velocity.y, Is.GreaterThan(speedBeforeFinalStep));
            Assert.That(runner.Velocity.y - speedBeforeFinalStep,
                Is.EqualTo(remaining * runner.JumpAcceleration).Within(0.0001f));
            Assert.That(runner.Velocity.y - startSpeed,
                Is.EqualTo(runner.JumpDuration.max * runner.JumpAcceleration).Within(0.0001f));
        }

        [Test]
        public void PR03_天井で上昇が止まり接地でジャンプ状態が戻る()
        {
            var runner = Runner(Platform(0f, ceiling: 2f));
            runner.StartJumping();
            bool touched = false;
            for (int i = 0; i < 120; i++)
            {
                runner.Run(1f / 120f);
                Assert.That(runner.Position.y, Is.LessThanOrEqualTo(1.50001f));
                if (Mathf.Abs(runner.Position.y - 1.5f) < 0.00001f)
                {
                    touched = true;
                    Assert.That(runner.Velocity.y, Is.LessThanOrEqualTo(0f));
                }
            }
            Assert.That(touched, Is.True);
            Assert.That(runner.Grounded, Is.True);
            Assert.That(runner.Position.y, Is.EqualTo(0.5f));
        }

        [Test]
        public void PR03_境界の余裕001以内は通りその外では境界へ戻って終了する()
        {
            var floor = Platform(0f, 1f);
            var next = Platform(2f, 1f, 0.009f);
            floor.Next = next;
            next.Next = Platform(4f, 1f, 0.009f);
            var runner = Runner(floor);
            for (int i = 0; i < 20; i++) Assert.That(runner.Run(1f / 120f), Is.True);
            runner.StartNewGame(floor);
            next.Opening = new R.FloatRange(0.011f, 100f);
            for (int i = 0; i < 30 && runner.Alive; i++) runner.Run(1f / 120f);
            Assert.That(runner.Alive, Is.False);
            Assert.That(runner.Position.x, Is.EqualTo(0.5f).Within(0.00001f));
            runner.StartNewGame(floor);
            Assert.That(runner.Alive, Is.True);
            Assert.That(runner.Position, Is.EqualTo(new Vector2(0f, 0.5f)));
            Assert.That(runner.SpeedX, Is.EqualTo(5f));
        }

        [Test]
        public void PR03_減速は半径1の内側だけ一度だけ速度を075倍にする()
        {
            var floor = Platform(0f);
            var runner = Runner(floor);
            floor.SlowdownItem = new GameObject("Slowdown").transform;
            floor.SlowdownItem.SetParent(root.transform);
            floor.SlowdownItem.position = new Vector3(1f, 0.5f, 0f);
            floor.Check(runner);
            Assert.That(runner.SpeedX, Is.EqualTo(5f));
            floor.SlowdownItem.position = new Vector3(0.999f, 0.5f, 0f);
            floor.Check(runner);
            Assert.That(runner.SpeedX, Is.EqualTo(3.75f));
            floor.Check(runner);
            Assert.That(runner.SpeedX, Is.EqualTo(3.75f));
            Assert.That(floor.SlowdownItem.gameObject.activeSelf, Is.False);
        }

        [Test]
        public void PR03_同じ種で同じ建物列になり返した物体を再利用する()
        {
            var prefab = Platform(0f, 5f);
            var first = prefab.GetInstance(root.transform);
            first.Next = Platform(20f);
            var savedNext = first.Next;
            Assert.That(first.Recycle(), Is.SameAs(savedNext));
            Assert.That(prefab.GetInstance(root.transform), Is.SameAs(first));
            Assert.That(first.Next, Is.Null);
            var camera = new GameObject("Camera").AddComponent<Camera>();
            camera.transform.SetParent(root.transform);
            camera.aspect = 1.6f;
            camera.fieldOfView = 30f;
            var view = camera.gameObject.AddComponent<R.TrackingCamera>();
            view.Track(Vector2.zero);
            var generator = new GameObject("Generator").AddComponent<R.SkylineGenerator>();
            generator.transform.SetParent(root.transform);
            generator.Prefabs = new[] { prefab };
            generator.Altitude = new R.FloatRange(-4f, 7f);
            generator.GapLength = new R.FloatRange(0f, 5f);
            generator.SequenceLength = new R.FloatRange(0f, 5f);
            Random.InitState(123);
            var a = generator.StartNewGame(view);
            var positions = new System.Collections.Generic.List<Vector3>();
            for (var item = a; item; item = item.Next) positions.Add(item.transform.localPosition);
            Random.InitState(123);
            var b = generator.StartNewGame(view);
            int count = 0;
            for (var item = b; item; item = item.Next)
                Assert.That(item.transform.localPosition, Is.EqualTo(positions[count++]));
            Assert.That(count, Is.EqualTo(positions.Count));
            Assert.That(count, Is.GreaterThan(3));
        }
    }
}
