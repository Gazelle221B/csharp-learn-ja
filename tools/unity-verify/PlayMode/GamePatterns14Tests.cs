using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP14 = CSharpLearn.GamePatterns.ObjectPool;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第14回(オブジェクトプール)のテストです。
    public sealed class GamePatterns14Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP14.GamePatterns14Scene NewScene()
        {
            root = new GameObject("Object pool test");
            return root.AddComponent<GP14.GamePatterns14Scene>();
        }

        [UnityTest] public IEnumerator GP14_玉は3つまでで4つ目は吹かない()
        {
            GP14.GamePatterns14Scene scene = NewScene();
            yield return null;
            scene.enabled = false; // Update で上がらないように止めます
            Assert.That(scene.Blow(), Is.True);
            Assert.That(scene.Blow(), Is.True);
            Assert.That(scene.Blow(), Is.True);
            Assert.That(scene.Blow(), Is.False, "空きがないときは吹かないはずです。");
            TestContext.Out.WriteLine($"[measure] GP14 all={scene.Pool.CountAll} active={scene.Pool.CountActive}");
            Assert.That(scene.Pool.CountAll, Is.EqualTo(3));
            Assert.That(scene.Pool.CountActive, Is.EqualTo(3));
            Assert.That(scene.Flying.Count, Is.EqualTo(3));
        }

        [UnityTest] public IEnumerator GP14_割れた玉は隠れて棚に戻り同じ物をまた使う()
        {
            GP14.GamePatterns14Scene scene = NewScene();
            yield return null;
            scene.enabled = false;
            var first = new HashSet<GameObject>();
            for (int i = 0; i < 3; i++)
            {
                scene.Blow();
                first.Add(scene.Flying[i].Item);
            }
            scene.Step(GP14.GamePatterns14Scene.PopHeight);
            Assert.That(scene.Flying.Count, Is.EqualTo(0));
            Assert.That(scene.Pool.CountInactive, Is.EqualTo(3));
            foreach (GameObject item in first) Assert.That(item.activeSelf, Is.False, "棚に戻った玉は隠れるはずです。");

            for (int round = 0; round < 4; round++)
            {
                scene.Blow();
                GameObject again = scene.Flying[0].Item;
                Assert.That(first.Contains(again), Is.True, "前に使った玉を借りるはずです。");
                Assert.That(again.activeSelf, Is.True);
                Assert.That(again.transform.localPosition, Is.EqualTo(GP14.GamePatterns14Scene.Nozzle), "借りた玉は吹き出し口に戻るはずです。");
                scene.Step(GP14.GamePatterns14Scene.PopHeight);
            }
            Assert.That(scene.Pool.CountAll, Is.EqualTo(3), "何回吹いても、作った玉は 3 つのままのはずです。");
        }

        [UnityTest] public IEnumerator GP14_玉はUpdateで上がって割れる()
        {
            GP14.GamePatterns14Scene scene = NewScene();
            yield return null;
            scene.Blow();
            float limit = Time.time + 5f;
            while (scene.Flying.Count > 0 && Time.time < limit) yield return null;
            Assert.That(scene.Flying.Count, Is.EqualTo(0), "割れる高さまで上がって、棚へ戻るはずです。");
            Assert.That(scene.Pool.CountInactive, Is.EqualTo(1));
        }
    }

    public sealed class GamePatterns14InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP14_Spaceで玉を吹く()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Object pool input test");
            GP14.GamePatterns14Scene scene = root.AddComponent<GP14.GamePatterns14Scene>();
            yield return null;
            yield return Tap(keyboard.spaceKey);
            Assert.That(scene.Pool.CountActive, Is.EqualTo(1));
            Assert.That(scene.Flying.Count, Is.EqualTo(1));
        }
    }
}
