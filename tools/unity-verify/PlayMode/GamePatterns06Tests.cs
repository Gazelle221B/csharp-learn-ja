using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP06 = CSharpLearn.GamePatterns.Observer;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第6回(観察者)のテストです。
    // 竿の Caught を聞く 2 つ(図鑑の棚・大物の明かり)が、OnEnable で登録し OnDisable で解除していることを確かめます。
    public sealed class GamePatterns06Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP06.GamePatterns06Scene NewScene()
        {
            root = new GameObject("Observer test");
            return root.AddComponent<GP06.GamePatterns06Scene>();
        }

        [UnityTest] public IEnumerator GP06_釣れると聞いている全員に届く()
        {
            GP06.GamePatterns06Scene scene = NewScene();
            yield return null;
            scene.Rod.Catch(new GP06.Fish("フナ", 20));
            scene.Rod.Catch(new GP06.Fish("コイ", 55));
            scene.Rod.Catch(new GP06.Fish("フナ", 18));
            Assert.That(scene.Shelf.Names, Is.EqualTo(new[] { "フナ", "コイ" }), "図鑑には、種類ごとに 1 回だけ載るはずです。");
            Assert.That(scene.Lamp.Flashes, Is.EqualTo(1), "50cm 以上はコイの 1 匹だけです。");
            Assert.That(scene.Lamp.Lit, Is.True);
        }

        [UnityTest] public IEnumerator GP06_知らせは登録した順に呼ばれCatchはその後に戻る()
        {
            GP06.GamePatterns06Scene scene = NewScene();
            yield return null;
            var order = new List<string>();
            // 棚と明かりの後に登録するので、呼ばれるのは最後です。そのとき棚はもう載せ終えています。
            scene.Rod.Caught += fish => order.Add($"テスト(棚 {scene.Shelf.Names.Count} 種類)");
            scene.Rod.Catch(new GP06.Fish("アユ", 25));
            order.Add("Catch から戻った");
            TestContext.Out.WriteLine("[measure] GP06 order=" + string.Join(" / ", order));
            Assert.That(order, Is.EqualTo(new[] { "テスト(棚 1 種類)", "Catch から戻った" }));
        }

        [UnityTest] public IEnumerator GP06_止めた明かりには届かず動かすとまた届く()
        {
            GP06.GamePatterns06Scene scene = NewScene();
            yield return null;
            scene.Lamp.enabled = false; // OnDisable で解除される
            scene.Rod.Catch(new GP06.Fish("コイ", 60));
            Assert.That(scene.Lamp.Flashes, Is.EqualTo(0), "止めている間は、知らせを聞いていないはずです。");
            Assert.That(scene.Shelf.Names.Count, Is.EqualTo(1), "棚は動いているので届きます。");
            scene.Lamp.enabled = true; // OnEnable で登録し直される
            scene.Rod.Catch(new GP06.Fish("コイ", 60));
            Assert.That(scene.Lamp.Flashes, Is.EqualTo(1));
        }

        [UnityTest] public IEnumerator GP06_消した棚は解除済みなので釣ってもエラーにならない()
        {
            GP06.GamePatterns06Scene scene = NewScene();
            yield return null;
            Object.Destroy(scene.Shelf.gameObject);
            yield return null;
            // 解除を忘れていると、消えた棚の OnCaught が呼ばれ、MissingReferenceException になります。
            Assert.DoesNotThrow(() => scene.Rod.Catch(new GP06.Fish("コイ", 55)));
            yield return null;
            LogAssert.NoUnexpectedReceived();
            Assert.That(scene.Lamp.Flashes, Is.EqualTo(1));
        }
    }

    // Space で釣り、M で明かりを止められることを、Input System の試験用キーボードで確かめます。
    public sealed class GamePatterns06InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP06_Spaceで釣りMで明かりを止められる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Observer input test");
            GP06.GamePatterns06Scene scene = root.AddComponent<GP06.GamePatterns06Scene>();
            yield return null;
            yield return Tap(keyboard.spaceKey); // フナ 20cm
            Assert.That(scene.Rod.Catches, Is.EqualTo(1));
            yield return Tap(keyboard.mKey);
            Assert.That(scene.Lamp.enabled, Is.False, "M で明かりを止めるはずです。");
            yield return Tap(keyboard.spaceKey); // コイ 55cm
            Assert.That(scene.Lamp.Flashes, Is.EqualTo(0), "止めている間に釣れた大物には、明かりは点きません。");
            Assert.That(scene.Shelf.Names, Is.EqualTo(new[] { "フナ", "コイ" }));
        }
    }
}
