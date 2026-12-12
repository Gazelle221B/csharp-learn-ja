using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP10 = CSharpLearn.GamePatterns.Prototype;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第10回(プロトタイプ)のテストです。
    public sealed class GamePatterns10Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP10.GamePatterns10Scene NewScene()
        {
            root = new GameObject("Prototype test");
            return root.AddComponent<GP10.GamePatterns10Scene>();
        }

        [UnityTest] public IEnumerator GP10_写しは見本と別のゲームオブジェクトで位置と大きさだけが違う()
        {
            GP10.GamePatterns10Scene scene = NewScene();
            yield return null;
            for (int i = 0; i < 4; i++) scene.Stamp();
            yield return null;
            Assert.That(scene.Copies.Count, Is.EqualTo(4));
            Assert.That(scene.Template.activeSelf, Is.False, "見本は隠したままのはずです。");
            Assert.That(scene.Copies.All(copy => copy.activeSelf && copy != scene.Template), Is.True);
            Assert.That(scene.Copies.Select(copy => Mathf.RoundToInt(copy.transform.localPosition.x)), Is.EqualTo(new[] { 1, 4, 6, 8 }));
            Assert.That(scene.Copies.Select(copy => copy.transform.localScale.x), Is.EqualTo(new[] { 0.75f, 0.75f, 1.25f, 1f }).Within(0.001f));
            Assert.That(scene.Copies.All(copy => copy.transform.Find("Head") != null), Is.True, "子(頭・体・マフラー)も一緒に写るはずです。");
            Assert.That(scene.Stamp(), Is.Null, "置く場所は 4 つまでです。");
        }

        [UnityTest] public IEnumerator GP10_写した後で見本を変えても写しは変わらない()
        {
            GP10.GamePatterns10Scene scene = NewScene();
            yield return null;
            GameObject first = scene.Stamp();
            Vector3 headBefore = first.transform.Find("Head").localScale;
            scene.Template.transform.Find("Head").localScale = Vector3.one * 2f; // 見本の頭を大きくする
            GameObject second = scene.Stamp();
            yield return null;
            Assert.That(first.transform.Find("Head").localScale, Is.EqualTo(headBefore), "写し終えた物は、見本を変えても変わりません。");
            Assert.That(second.transform.Find("Head").localScale.x, Is.EqualTo(2f).Within(0.001f), "後から写した物は、今の見本と同じになります。");
        }

        [UnityTest] public IEnumerator GP10_materialで変えたマフラーは4つ目の写しだけ()
        {
            GP10.GamePatterns10Scene scene = NewScene();
            yield return null;
            for (int i = 0; i < 4; i++) scene.Stamp();
            yield return null;
            Material shared = scene.TemplateScarf.sharedMaterial;
            Material[] scarves = scene.Copies.Select(copy => copy.transform.Find("Scarf").GetComponent<Renderer>().sharedMaterial).ToArray();
            Assert.That(scarves.Take(3).All(material => material == shared), Is.True, "1〜3 つ目は、見本と同じ材質を分け合うはずです。");
            Assert.That(scarves[3], Is.Not.SameAs(shared), "4 つ目は、Renderer.material で自分専用の材質になるはずです。");
            Color red = shared.GetColor("_BaseColor");
            Color blue = scarves[3].GetColor("_BaseColor");
            TestContext.Out.WriteLine($"[measure] GP10 template scarf={red} copy4 scarf={blue}");
            Assert.That(red.r, Is.GreaterThan(red.b), "見本のマフラーは赤のままのはずです。");
            Assert.That(blue.b, Is.GreaterThan(blue.r));
        }
    }

    public sealed class GamePatterns10InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP10_Spaceを押すたびに1つずつ写して置く()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Prototype input test");
            GP10.GamePatterns10Scene scene = root.AddComponent<GP10.GamePatterns10Scene>();
            yield return null;
            yield return Tap(keyboard.spaceKey);
            Assert.That(scene.Copies.Count, Is.EqualTo(1));
            yield return Tap(keyboard.spaceKey);
            Assert.That(scene.Copies.Count, Is.EqualTo(2));
            Assert.That(scene.Copies[1].transform.localPosition.x, Is.EqualTo(4f).Within(0.001f));
        }
    }
}
