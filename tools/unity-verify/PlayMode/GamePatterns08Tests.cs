using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.TestTools;
using GP08 = CSharpLearn.GamePatterns.Component;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第8回(コンポーネント)のテストです。
    // 時間の進みを 1 フレーム 0.1 秒に決め、何フレーム目にどこにいるかを毎回同じにします。
    public sealed class GamePatterns08Tests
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
            Time.captureDeltaTime = previousCapture;
            if (root != null) Object.Destroy(root);
        }

        [UnityTest] public IEnumerator GP08_RequireComponentで歩く部品が一緒に付く()
        {
            root = new GameObject("Component require test");
            Assert.That(root.GetComponent<GP08.Walker>(), Is.Null);
            root.AddComponent<GP08.Pacer>();
            Assert.That(root.GetComponent<GP08.Walker>(), Is.Not.Null, "Pacer の [RequireComponent] で Walker が付くはずです。");
            yield return null;
        }

        [UnityTest] public IEnumerator GP08_ヒツジは柵の間を行き来して当たるたびに鳴く()
        {
            root = new GameObject("Component test");
            GP08.GamePatterns08Scene scene = root.AddComponent<GP08.GamePatterns08Scene>();
            Transform sheep = scene.Sheep.transform;
            float min = float.MaxValue, max = float.MinValue;
            for (int frame = 0; frame < 70; frame++)
            {
                yield return null;
                min = Mathf.Min(min, sheep.localPosition.x);
                max = Mathf.Max(max, sheep.localPosition.x);
            }
            int bleats = scene.Sheep.GetComponent<GP08.Bleat>().Count;
            TestContext.Out.WriteLine($"[measure] GP08 sheep x={min:0.00}..{max:0.00} bleats={bleats}");
            Assert.That(min, Is.GreaterThanOrEqualTo(GP08.Walker.Left - 0.001f));
            Assert.That(max, Is.LessThanOrEqualTo(GP08.Walker.Right + 0.001f));
            Assert.That(max, Is.GreaterThan(GP08.Walker.Right - 0.01f), "右の柵の手前まで歩くはずです。");
            Assert.That(min, Is.LessThan(GP08.Walker.Left + 0.01f), "向きを変えて、左の柵の手前まで戻るはずです。");
            // 1 フレームに 0.2 進むので、4 から右端まで約 10 フレーム、端から端まで約 25 フレーム。70 フレームで 3 回当たる。
            Assert.That(bleats, Is.EqualTo(3));
        }

        [UnityTest] public IEnumerator GP08_鳴く部品を持たない子ヒツジも同じ部品で歩く()
        {
            root = new GameObject("Component lamb test");
            GP08.GamePatterns08Scene scene = root.AddComponent<GP08.GamePatterns08Scene>();
            Assert.That(scene.Lamb.GetComponent<GP08.Bleat>(), Is.Null);
            Assert.That(scene.Lamb.GetComponent<GP08.Walker>(), Is.Not.Null);
            float start = scene.Lamb.transform.localPosition.x;
            for (int frame = 0; frame < 5; frame++) yield return null;
            Assert.That(scene.Lamb.transform.localPosition.x, Is.GreaterThan(start + 0.5f), "子ヒツジも Pacer と Walker で歩くはずです。");
            Assert.That(scene.Dog.transform.localPosition.x, Is.EqualTo(2f).Within(0.001f), "キーを押さなければ犬は動きません。");
        }
    }

    // A と D で犬が歩き、柵の手前で止まることを、Input System の試験用キーボードで確かめます。
    public sealed class GamePatterns08InputTests : InputTestFixture
    {
        GameObject root;
        float previousCapture;

        [SetUp]
        public override void Setup()
        {
            base.Setup();
            previousCapture = Time.captureDeltaTime;
            Time.captureDeltaTime = 0.1f;
        }

        [TearDown]
        public override void TearDown()
        {
            Time.captureDeltaTime = previousCapture;
            if (root != null) Object.DestroyImmediate(root);
            base.TearDown();
        }

        [UnityTest] public IEnumerator GP08_Dを押す間だけ右へ歩き柵の手前で止まる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Component input test");
            GP08.GamePatterns08Scene scene = root.AddComponent<GP08.GamePatterns08Scene>();
            yield return null;
            Transform dog = scene.Dog.transform;
            Press(keyboard.dKey);
            for (int frame = 0; frame < 5; frame++) yield return null;
            float afterFive = dog.localPosition.x;
            for (int frame = 0; frame < 30; frame++) yield return null;
            float held = dog.localPosition.x;
            Release(keyboard.dKey);
            yield return null;
            yield return null;
            float released = dog.localPosition.x;
            Press(keyboard.aKey);
            for (int frame = 0; frame < 5; frame++) yield return null;
            Release(keyboard.aKey);
            TestContext.Out.WriteLine($"[measure] GP08 dog x after5={afterFive:0.00} held={held:0.00} released={released:0.00} left={dog.localPosition.x:0.00}");
            Assert.That(afterFive, Is.GreaterThan(2.5f));
            Assert.That(held, Is.EqualTo(GP08.Walker.Right).Within(0.001f), "柵の手前(x = 6)で止まるはずです。");
            Assert.That(released, Is.EqualTo(held).Within(0.001f), "離すと止まるはずです。");
            Assert.That(dog.localPosition.x, Is.LessThan(held - 0.5f), "A で左へ戻るはずです。");
        }
    }
}
