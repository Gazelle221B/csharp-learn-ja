using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP07 = CSharpLearn.GamePatterns.EventQueue;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第7回(イベントキュー)のテストです。
    // テストのコルーチンは、各フレームの Update の後に戻ってくるので、yield 1 回で Update がちょうど 1 回走ります。
    public sealed class GamePatterns07Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP07.GamePatterns07Scene NewScene(int maxPerFrame)
        {
            root = new GameObject("Event Queue test");
            GP07.GamePatterns07Scene scene = root.AddComponent<GP07.GamePatterns07Scene>();
            scene.Queue.MaxPerFrame = maxPerFrame;
            return scene;
        }

        [UnityTest] public IEnumerator GP07_積んだだけでは出ず次のUpdateで出る()
        {
            GP07.GamePatterns07Scene scene = NewScene(2);
            yield return null;
            scene.Queue.Send(GP07.GamePatterns07Scene.Treasure);
            Assert.That(scene.ShownLines, Is.Empty, "Send は積むだけです。");
            Assert.That(scene.Queue.WaitingCount, Is.EqualTo(1));
            yield return null;
            Assert.That(scene.ShownLines, Is.EqualTo(new[] { "宝箱を開けた" }));
            Assert.That(scene.Queue.WaitingCount, Is.EqualTo(0));
        }

        [UnityTest] public IEnumerator GP07_1フレームに出す数を超えた分は次のフレームに回る()
        {
            GP07.GamePatterns07Scene scene = NewScene(1);
            yield return null;
            scene.Queue.Send(GP07.GamePatterns07Scene.Treasure);
            for (int i = 0; i < 4; i++) scene.Queue.Send(GP07.GamePatterns07Scene.Coin);
            scene.Queue.Send(GP07.GamePatterns07Scene.Level);
            Assert.That(scene.Queue.WaitingCount, Is.EqualTo(3), "コイン 4 つは 1 つにまとまるので、待っているのは 3 個です。");
            int[] shownAfter = new int[3];
            for (int i = 0; i < 3; i++)
            {
                yield return null;
                shownAfter[i] = scene.ShownLines.Count;
            }
            TestContext.Out.WriteLine("[measure] GP07 shown=" + string.Join(",", shownAfter) + " lines=" + string.Join(" / ", scene.ShownLines));
            Assert.That(shownAfter, Is.EqualTo(new[] { 1, 2, 3 }), "1 フレームに 1 個ずつ出るはずです。");
            Assert.That(scene.ShownLines, Is.EqualTo(new[] { "宝箱を開けた", "コインを拾った ×4", "レベルが上がった" }));
        }

        [UnityTest] public IEnumerator GP07_出している途中に積まれた物は次のフレームに出る()
        {
            GP07.GamePatterns07Scene scene = NewScene(5);
            yield return null;
            // 宝箱が出たら、続けてレベルのお知らせを積む(出している途中に積む)。
            scene.Queue.Shown += (notice, frame) =>
            {
                if (notice.Text == GP07.GamePatterns07Scene.Treasure) scene.Queue.Send(GP07.GamePatterns07Scene.Level);
            };
            scene.Queue.Send(GP07.GamePatterns07Scene.Treasure);
            yield return null;
            Assert.That(scene.ShownLines, Is.EqualTo(new[] { "宝箱を開けた" }), "5 個まで出せても、途中で積まれた物はこのフレームには出しません。");
            Assert.That(scene.Queue.WaitingCount, Is.EqualTo(1));
            yield return null;
            Assert.That(scene.ShownLines, Is.EqualTo(new[] { "宝箱を開けた", "レベルが上がった" }));
        }

        [UnityTest] public IEnumerator GP07_出たお知らせの棒は多くても6本まで()
        {
            GP07.GamePatterns07Scene scene = NewScene(3);
            yield return null;
            for (int i = 0; i < 4; i++)
            {
                scene.Queue.Send(GP07.GamePatterns07Scene.Treasure);
                scene.Queue.Send(GP07.GamePatterns07Scene.Coin);
                yield return null;
            }
            yield return null;
            int rows = 0;
            foreach (Transform child in root.transform)
            {
                if (child.name.StartsWith("Notice ")) rows++;
            }
            Assert.That(scene.ShownLines.Count, Is.EqualTo(8));
            Assert.That(rows, Is.EqualTo(GP07.GamePatterns07Scene.MaxRows));
        }
    }

    // T・C・L のキーで積めることを、Input System の試験用キーボードで確かめます。
    public sealed class GamePatterns07InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP07_キーで積んだお知らせが順に出る()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Event Queue input test");
            GP07.GamePatterns07Scene scene = root.AddComponent<GP07.GamePatterns07Scene>();
            yield return null;
            yield return Tap(keyboard.tKey);
            yield return Tap(keyboard.cKey);
            yield return Tap(keyboard.lKey);
            yield return null;
            Assert.That(scene.ShownLines, Is.EqualTo(new[] { "宝箱を開けた", "コインを拾った", "レベルが上がった" }));
        }
    }
}
