using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP11 = CSharpLearn.GamePatterns.SubclassSandbox;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第11回(サブクラス・サンドボックス)のテストです。
    public sealed class GamePatterns11Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP11.GamePatterns11Scene NewScene()
        {
            root = new GameObject("Subclass Sandbox test");
            return root.AddComponent<GP11.GamePatterns11Scene>();
        }

        [UnityTest] public IEnumerator GP11_道具のStepは舞台の端で止まる()
        {
            GP11.GamePatterns11Scene scene = NewScene();
            yield return null;
            scene.Perform(0);
            Assert.That(scene.Stage.Position, Is.EqualTo(4));
            scene.Perform(0);
            yield return null;
            // sandbox.cs と同じ: 1 → 4 → 6(端で止まる)
            Assert.That(scene.Stage.Position, Is.EqualTo(6));
            Assert.That(scene.Stage.Puppet.localPosition.x, Is.EqualTo(6f).Within(0.001f), "人形の Transform も位置 6 にあるはずです。");
        }

        [UnityTest] public IEnumerator GP11_拍手は基底クラスが芸ごとに1回だけ足す()
        {
            GP11.GamePatterns11Scene scene = NewScene();
            yield return null;
            scene.Perform(0);
            scene.Perform(1);
            scene.Perform(2);
            yield return null;
            Assert.That(scene.Stage.Applause, Is.EqualTo(3), "どの芸も、Run が 1 回ずつ拍手を足すはずです。");
            Assert.That(scene.Stage.Facing, Is.EqualTo(-1), "回るで左向きになるはずです。");
            Assert.That(scene.Stage.Puppet.localRotation.eulerAngles.y, Is.EqualTo(180f).Within(0.01f));
        }

        [UnityTest] public IEnumerator GP11_芸は基底クラスの型でまとめて扱える()
        {
            GP11.GamePatterns11Scene scene = NewScene();
            yield return null;
            GP11.Trick[] found = scene.Stage.Puppet.GetComponents<GP11.Trick>();
            Assert.That(found.Length, Is.EqualTo(3));
            Assert.That(scene.Tricks[2].TrickName, Is.EqualTo("赤い光"));
            scene.Perform(2);
            yield return null;
            Color lamp = scene.Stage.Lamp.sharedMaterial.GetColor("_BaseColor");
            TestContext.Out.WriteLine($"[measure] GP11 lamp={lamp}");
            Assert.That(lamp.r, Is.GreaterThan(0.9f));
            Assert.That(lamp.g, Is.LessThan(0.3f), "照明が赤くなるはずです。");
        }
    }

    public sealed class GamePatterns11InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP11_数字のキーで芸を演じる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Subclass Sandbox input test");
            GP11.GamePatterns11Scene scene = root.AddComponent<GP11.GamePatterns11Scene>();
            yield return null;
            yield return Tap(keyboard.digit1Key);
            yield return Tap(keyboard.digit2Key);
            yield return Tap(keyboard.digit1Key);
            // 1 → 4(右へ 3)、左を向く、4 → 1(左へ 3)
            Assert.That(scene.Stage.Position, Is.EqualTo(1));
            Assert.That(scene.Stage.Applause, Is.EqualTo(3));
        }
    }
}
