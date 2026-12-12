using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP09 = CSharpLearn.GamePatterns.TypeObject;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第9回(型オブジェクト)のテストです。
    public sealed class GamePatterns09Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP09.GamePatterns09Scene NewScene()
        {
            root = new GameObject("Type Object test");
            return root.AddComponent<GP09.GamePatterns09Scene>();
        }

        [UnityTest] public IEnumerator GP09_同じ種類のブロックは同じScriptableObjectを指す()
        {
            GP09.GamePatterns09Scene scene = NewScene();
            yield return null;
            Assert.That(scene.Blocks[0].Kind, Is.SameAs(scene.Blocks[3].Kind), "左から 1 番目と 4 番目は、同じ「ふつう」を指すはずです。");
            Assert.That(scene.Blocks[1].Kind, Is.Not.SameAs(scene.Blocks[0].Kind));
            Assert.That(scene.Blocks[0].Kind, Is.InstanceOf<ScriptableObject>());
            Assert.That(scene.Blocks.Select(block => block.Hits), Is.EqualTo(new[] { 1, 2, 3, 1 }));
        }

        [UnityTest] public IEnumerator GP09_いちばん左に当てると第9回の例と同じ点になる()
        {
            GP09.GamePatterns09Scene scene = NewScene();
            yield return null;
            int[] scores = new int[4];
            for (int i = 0; i < 4; i++)
            {
                scene.HitLeftmost();
                yield return null;
                scores[i] = scene.Score;
            }
            TestContext.Out.WriteLine("[measure] GP09 scores=" + string.Join(",", scores) + " hits=" + string.Join(",", scene.Blocks.Select(block => block.Hits)));
            // type-object.cs の出力: 点 10・10・25・25、最後は .. .. @2 #1
            Assert.That(scores, Is.EqualTo(new[] { 10, 10, 25, 25 }));
            Assert.That(scene.Blocks.Select(block => block.Hits), Is.EqualTo(new[] { 0, 0, 2, 1 }));
            Assert.That(scene.Blocks[0].gameObject.activeSelf, Is.False, "壊れたブロックは見えなくなるはずです。");
        }

        [UnityTest] public IEnumerator GP09_種類の点を変えると同じ種類のブロック全部に効く()
        {
            GP09.GamePatterns09Scene scene = NewScene();
            yield return null;
            scene.KindOf('#').points = 50; // 種類のオブジェクトの値を 1 か所だけ変える
            for (int i = 0; i < 7; i++) scene.HitLeftmost();
            yield return null;
            // ふつう 2 つ(50 + 50)+ 氷 15 + かたい 30
            Assert.That(scene.Score, Is.EqualTo(145));
            Assert.That(scene.Blocks.All(block => block.Hits == 0), Is.True);
        }
    }

    // Space で当てられることを、Input System の試験用キーボードで確かめます。
    public sealed class GamePatterns09InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP09_Spaceでいちばん左のブロックに当たる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Type Object input test");
            GP09.GamePatterns09Scene scene = root.AddComponent<GP09.GamePatterns09Scene>();
            yield return null;
            yield return Tap(keyboard.spaceKey);
            yield return Tap(keyboard.spaceKey);
            Assert.That(scene.Blocks.Select(block => block.Hits), Is.EqualTo(new[] { 0, 1, 3, 1 }));
            Assert.That(scene.Score, Is.EqualTo(10));
        }
    }
}
