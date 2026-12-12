using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP16 = CSharpLearn.GamePatterns.DirtyFlag;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第16回(ダーティフラグ)のテストです。
    public sealed class GamePatterns16Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP16.GamePatterns16Scene NewScene()
        {
            root = new GameObject("Dirty flag test");
            return root.AddComponent<GP16.GamePatterns16Scene>();
        }

        static string Names(GP16.GamePatterns16Scene scene) => string.Join("・", scene.Order.ConvertAll(racer => racer.Name));

        [UnityTest] public IEnumerator GP16_点数が変わらないフレームでは並べ直さない()
        {
            GP16.GamePatterns16Scene scene = NewScene();
            yield return null;
            Assert.That(scene.Sorts, Is.EqualTo(1), "はじめの 1 回だけ並べるはずです。");
            Assert.That(scene.Dirty, Is.False);
            for (int i = 0; i < 10; i++) yield return null;
            TestContext.Out.WriteLine($"[measure] GP16 sorts-after-11-frames={scene.Sorts}");
            Assert.That(scene.Sorts, Is.EqualTo(1), "点数が変わらなければ、並べ直さないはずです。");
        }

        [UnityTest] public IEnumerator GP16_同じフレームに何回変わっても並べ直すのは1回()
        {
            GP16.GamePatterns16Scene scene = NewScene();
            yield return null;
            scene.AddScore(2, 3);
            scene.AddScore(1, 2);
            scene.AddScore(0, 1);
            Assert.That(scene.Dirty, Is.True, "点数を足すと印が付くはずです。");
            Assert.That(scene.Sorts, Is.EqualTo(1), "足しただけでは、まだ並べ直さないはずです。");
            yield return null;
            Assert.That(scene.Sorts, Is.EqualTo(2));
            Assert.That(scene.Dirty, Is.False);
            Assert.That(Names(scene), Is.EqualTo("きいろ・あか・あお"));
        }

        [UnityTest] public IEnumerator GP16_棒は点数の大きい順に上から並び長さは点数に合う()
        {
            GP16.GamePatterns16Scene scene = NewScene();
            yield return null;
            scene.AddScore(0, 4);
            scene.AddScore(2, 1);
            yield return null;
            Assert.That(Names(scene), Is.EqualTo("あお・きいろ・あか"));
            float previousY = float.MaxValue;
            foreach (GP16.Racer racer in scene.Order)
            {
                float y = racer.Bar.localPosition.y;
                Assert.That(y, Is.LessThan(previousY), racer.Name + " は前の人より下のはずです。");
                previousY = y;
                float length = GP16.GamePatterns16Scene.BaseLength + racer.Score * GP16.GamePatterns16Scene.LengthPerPoint;
                Assert.That(racer.Bar.localScale.x, Is.EqualTo(length).Within(0.0001f), racer.Name + " の棒の長さ");
            }
        }

        [UnityTest] public IEnumerator GP16_TransformのhasChangedは読んだ側が戻すまでtrueのまま()
        {
            GP16.GamePatterns16Scene scene = NewScene();
            yield return null;
            Transform bar = scene.Racers[0].Bar;
            bar.hasChanged = false;
            yield return null;
            Assert.That(bar.hasChanged, Is.False, "動かさなければ false のままのはずです。");
            bar.localPosition += Vector3.up * 0.1f;
            Assert.That(bar.hasChanged, Is.True, "動かすと true になるはずです。");
            yield return null;
            yield return null;
            Assert.That(bar.hasChanged, Is.True, "フレームが進んでも、自分では false に戻らないはずです。");
            bar.hasChanged = false;
            Assert.That(bar.hasChanged, Is.False);
        }
    }

    public sealed class GamePatterns16InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP16_キー123で点数を足して並べ直す()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Dirty flag input test");
            GP16.GamePatterns16Scene scene = root.AddComponent<GP16.GamePatterns16Scene>();
            yield return null;
            int before = scene.Sorts;
            yield return Tap(keyboard.digit1Key);
            Assert.That(scene.Sorts, Is.EqualTo(before + 1), "キー 1 回で、並べ直しは 1 回のはずです。");
            yield return Tap(keyboard.digit2Key);
            yield return Tap(keyboard.digit2Key);
            for (int i = 0; i < 3; i++) yield return Tap(keyboard.digit3Key);
            Assert.That(scene.Racers.ConvertAll(racer => racer.Score), Is.EqualTo(new[] { 1, 2, 3 }));
            Assert.That(string.Join("・", scene.Order.ConvertAll(racer => racer.Name)), Is.EqualTo("きいろ・あか・あお"));
            Assert.That(scene.Sorts, Is.EqualTo(before + 6), "キーを押した 6 回だけ並べ直すはずです。");
        }
    }
}
