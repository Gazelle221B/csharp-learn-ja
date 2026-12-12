using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP05 = CSharpLearn.GamePatterns.State;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第5回(状態)のテストです。
    // Time.captureDeltaTime で 1 フレームを 0.1 秒に固定し、様子の切り替わりと、入るとき・出るときの仕事を確かめます。
    public sealed class GamePatterns05Tests
    {
        GameObject root;
        float previousCapture;

        [SetUp] public void SetUp()
        {
            previousCapture = Time.captureDeltaTime;
            Time.captureDeltaTime = 0.1f;
        }

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
            Time.captureDeltaTime = previousCapture;
        }

        GP05.Drone NewDrone()
        {
            root = new GameObject("State test");
            return root.AddComponent<GP05.GamePatterns05Scene>().Drone;
        }

        [UnityTest] public IEnumerator GP05_飛ぶとプロペラが回り降りると止まる()
        {
            GP05.Drone drone = NewDrone();
            yield return null;
            drone.Handle('u');
            Assert.That(drone.State, Is.InstanceOf<GP05.FlyingState>());
            Assert.That(drone.Propeller, Is.True, "飛行に入るときに、プロペラを回します。");
            Assert.That(drone.Height, Is.GreaterThan(0f));
            drone.Handle('l');
            Assert.That(drone.State, Is.InstanceOf<GP05.LandedState>());
            Assert.That(drone.Propeller, Is.False, "飛行から出るときに、プロペラを止めます。");
            Assert.That(drone.Height, Is.EqualTo(0f));
        }

        [UnityTest] public IEnumerator GP05_電池が尽きると自分で着地しプロペラも止まる()
        {
            GP05.Drone drone = NewDrone();
            yield return null;
            drone.Handle('u');
            for (int i = 0; i < 40 && drone.State is GP05.FlyingState; i++) yield return null;
            TestContext.Out.WriteLine($"[measure] GP05 battery={drone.Battery:F2} state={drone.State.Name}");
            Assert.That(drone.State, Is.InstanceOf<GP05.LandedState>(), "電池 30 は、0.1 秒に 1 ずつ減って 3 秒ほどで尽きます。");
            Assert.That(drone.Battery, Is.EqualTo(0f));
            Assert.That(drone.Propeller, Is.False, "どこから着地しても、飛行の Exit がプロペラを止めます。");
            drone.Handle('u');
            Assert.That(drone.State, Is.InstanceOf<GP05.LandedState>(), "電池が 0 のときは飛べません。");
        }

        [UnityTest] public IEnumerator GP05_充電は線をつないで100で止まり外すと線も外れる()
        {
            GP05.Drone drone = NewDrone();
            yield return null;
            drone.Handle('c');
            Assert.That(drone.Cable, Is.True, "充電に入るときに、線をつなぎます。");
            for (int i = 0; i < 50; i++) yield return null;
            Assert.That(drone.Battery, Is.EqualTo(100f), "1 秒に 20 ずつ増えますが、100 で止まります。");
            drone.Handle('u');
            Assert.That(drone.State, Is.InstanceOf<GP05.ChargingState>(), "充電中は、U を押しても飛びません。");
            drone.Handle('c');
            Assert.That(drone.Cable, Is.False, "充電から出るときに、線を外します。");
            Assert.That(drone.State, Is.InstanceOf<GP05.LandedState>());
        }

        [UnityTest] public IEnumerator GP05_写真の枚数は飛ぶたびに0から数える()
        {
            GP05.Drone drone = NewDrone();
            drone.Battery = 100f;
            yield return null;
            drone.Handle('u');
            drone.Handle('p');
            drone.Handle('p');
            drone.Handle('l');
            Assert.That(drone.LastFlightPhotos, Is.EqualTo(2));
            drone.Handle('p'); // 着地中は撮らない
            drone.Handle('u');
            drone.Handle('l');
            Assert.That(drone.LastFlightPhotos, Is.EqualTo(0), "飛ぶたびに新しい FlyingState を作るので、0 から数えます。");
            Assert.That(drone.Changes, Is.EqualTo(4));
        }
    }

    // U・P・L のキーで、飛んで写真を撮って降りられることを、Input System の試験用キーボードで確かめます。
    public sealed class GamePatterns05InputTests : InputTestFixture
    {
        GameObject root;

        [TearDown]
        public override void TearDown()
        {
            if (root != null) Object.DestroyImmediate(root);
            base.TearDown();
        }

        IEnumerator Tap(ButtonControl key)
        {
            Press(key);
            yield return null;
            Release(key);
            yield return null;
        }

        [UnityTest] public IEnumerator GP05_キーで飛んで撮って降りられる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("State input test");
            GP05.Drone drone = root.AddComponent<GP05.GamePatterns05Scene>().Drone;
            yield return null;
            yield return Tap(keyboard.uKey);
            Assert.That(drone.State, Is.InstanceOf<GP05.FlyingState>(), "U で飛ぶはずです。");
            yield return Tap(keyboard.pKey);
            yield return Tap(keyboard.lKey);
            Assert.That(drone.State, Is.InstanceOf<GP05.LandedState>(), "L で降りるはずです。");
            Assert.That(drone.LastFlightPhotos, Is.EqualTo(1));
        }
    }
}
