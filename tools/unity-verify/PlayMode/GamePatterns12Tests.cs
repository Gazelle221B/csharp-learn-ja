using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP12 = CSharpLearn.GamePatterns.Bytecode;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第12回(バイトコード)のテストです。
    public sealed class GamePatterns12Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP12.GamePatterns12Scene NewScene()
        {
            root = new GameObject("Bytecode test");
            return root.AddComponent<GP12.GamePatterns12Scene>();
        }

        [Test] public void GP12_機械は数の並びをスタックで動かす()
        {
            var machine = new GP12.Machine();
            var player = new GP12.Player { Coins = 3 };
            var code = machine.Assemble("コイン\n積む 2\nかける\nコインにする");
            Assert.That(code, Is.EqualTo(new[] { 1, 0, 2, 4, 5 }), "assemble.cs と同じ数の並びになるはずです。");
            Assert.That(machine.Run(code, player), Is.EqualTo("ふつうに終わった"));
            Assert.That(player.Coins, Is.EqualTo(6));
            machine.Assemble("コイン\n積む\nかけろ");
            Assert.That(machine.Error, Is.EqualTo("2 行目: 積む の後ろに数がない"));
        }

        [Test] public void GP12_まちがった命令でも見張りが止める()
        {
            var machine = new GP12.Machine();
            string Run(string text) => machine.Run(machine.Assemble(text), new GP12.Player());
            // guard.cs と同じ結果
            Assert.That(Run("積む 1\n跳ぶ 0"), Is.EqualTo("スタックがいっぱい(8 個まで)"));
            Assert.That(Run("跳ぶ 0"), Is.EqualTo("100 手で打ち切り"));
            Assert.That(Run("足す"), Is.EqualTo("取り出す数が足りない"));
        }

        [UnityTest] public IEnumerator GP12_さいころを振ると第12回の盤と同じに進む()
        {
            GP12.GamePatterns12Scene scene = NewScene();
            yield return null;
            int[] positions = new int[4];
            int[] coins = new int[4];
            for (int i = 0; i < 4; i++)
            {
                scene.Roll();
                yield return null;
                positions[i] = scene.Player.Position;
                coins[i] = scene.Player.Coins;
            }
            TestContext.Out.WriteLine("[measure] GP12 positions=" + string.Join(",", positions) + " coins=" + string.Join(",", coins));
            // board.cs の出力: 位置 2・6・7・9、コイン 4・4・8・8
            Assert.That(positions, Is.EqualTo(new[] { 2, 6, 7, 9 }));
            Assert.That(coins, Is.EqualTo(new[] { 4, 4, 8, 8 }));
            Transform token = root.transform.Find("Token");
            Assert.That(token.localPosition.x, Is.EqualTo(9f).Within(0.001f), "駒がゴールのマスにあるはずです。");
        }

        [UnityTest] public IEnumerator GP12_マスの命令の文字を変えるとコードを変えずに効果が変わる()
        {
            GP12.GamePatterns12Scene scene = NewScene();
            yield return null;
            scene.Squares[7].source = "コイン\n積む 3\nかける\nコインにする"; // 2 倍を 3 倍に書き換える
            for (int i = 0; i < 3; i++) scene.Roll();
            yield return null;
            Assert.That(scene.Player.Position, Is.EqualTo(7));
            Assert.That(scene.Player.Coins, Is.EqualTo(12), "4 枚の 3 倍で 12 枚になるはずです。");
            Assert.That(scene.LastResult, Is.EqualTo("ふつうに終わった"));
        }
    }

    public sealed class GamePatterns12InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP12_Spaceでさいころを振る()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Bytecode input test");
            GP12.GamePatterns12Scene scene = root.AddComponent<GP12.GamePatterns12Scene>();
            yield return null;
            yield return Tap(keyboard.spaceKey);
            Assert.That(scene.Player.Position, Is.EqualTo(2));
            Assert.That(scene.Player.Coins, Is.EqualTo(4), "位置 2 のマスの命令(コイン+3)が動くはずです。");
        }
    }
}
