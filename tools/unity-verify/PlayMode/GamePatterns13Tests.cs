using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP13 = CSharpLearn.GamePatterns.Flyweight;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第13回(フライウェイト)のテストです。
    public sealed class GamePatterns13Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP13.GamePatterns13Scene NewScene()
        {
            root = new GameObject("Flyweight test");
            return root.AddComponent<GP13.GamePatterns13Scene>();
        }

        [UnityTest] public IEnumerator GP13_魚12匹が材質2つを分け合う()
        {
            GP13.GamePatterns13Scene scene = NewScene();
            yield return null;
            int medaka = scene.Fishes.FindAll(fish => fish.Kind == scene.Medaka).Count;
            int goldfish = scene.Fishes.FindAll(fish => fish.Kind == scene.Goldfish).Count;
            TestContext.Out.WriteLine($"[measure] GP13 fishes={scene.Fishes.Count} materials={scene.MaterialCount()}");
            Assert.That(medaka, Is.EqualTo(8));
            Assert.That(goldfish, Is.EqualTo(4));
            Assert.That(scene.MaterialCount(), Is.EqualTo(2), "メダカと金魚で、材質は 1 つずつのはずです。");
            foreach (GP13.Fish fish in scene.Fishes)
                Assert.That(fish.Renderer.sharedMaterial, Is.SameAs(fish.Kind.Material), fish.Renderer.name + " は種類の材質を使うはずです。");
        }

        [UnityTest] public IEnumerator GP13_泳ぐ速さは種類が持つ()
        {
            GP13.GamePatterns13Scene scene = NewScene();
            yield return null;
            scene.enabled = false; // Update で進まないように止めて、自分で進めます
            GP13.Fish medaka = scene.Fishes.Find(fish => fish.Kind == scene.Medaka);
            GP13.Fish goldfish = scene.Fishes.Find(fish => fish.Kind == scene.Goldfish);
            float medakaStart = medaka.X;
            float goldfishStart = goldfish.X;
            scene.Swim(1f);
            Assert.That(scene.Medaka.Speed, Is.EqualTo(2f));
            Assert.That(scene.Goldfish.Speed, Is.EqualTo(1f));
            Assert.That(Mathf.Repeat(medaka.X - medakaStart, GP13.GamePatterns13Scene.TankWidth), Is.EqualTo(2f).Within(0.001f));
            Assert.That(Mathf.Repeat(goldfish.X - goldfishStart, GP13.GamePatterns13Scene.TankWidth), Is.EqualTo(1f).Within(0.001f));
            Assert.That(medaka.Renderer.transform.localPosition.x, Is.EqualTo(medaka.X).Within(0.001f), "見た目の位置も動くはずです。");
        }

        [UnityTest] public IEnumerator GP13_1匹だけ白くすると材質が3つになり残りは分け合ったまま()
        {
            GP13.GamePatterns13Scene scene = NewScene();
            yield return null;
            Color shared = scene.Medaka.Material.GetColor("_BaseColor");
            scene.MakeSecondMedakaPale();
            yield return null;
            var medaka = scene.Fishes.FindAll(fish => fish.Kind == scene.Medaka);
            Assert.That(scene.MaterialCount(), Is.EqualTo(3));
            Assert.That(medaka[1].Renderer.sharedMaterial, Is.Not.SameAs(scene.Medaka.Material), "2 匹目は自分専用の材質になるはずです。");
            Assert.That(medaka[1].Renderer.sharedMaterial.GetColor("_BaseColor").r, Is.GreaterThan(0.9f));
            for (int i = 0; i < medaka.Count; i++)
            {
                if (i == 1) continue;
                Assert.That(medaka[i].Renderer.sharedMaterial, Is.SameAs(scene.Medaka.Material), $"{i + 1} 匹目は分け合う材質のままのはずです。");
            }
            Assert.That(scene.Medaka.Material.GetColor("_BaseColor"), Is.EqualTo(shared), "分け合う材質の色は変わらないはずです。");
            scene.MakeSecondMedakaPale();
            Assert.That(scene.MaterialCount(), Is.EqualTo(3), "2 回目では増えないはずです。");
        }
    }

    public sealed class GamePatterns13InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP13_Spaceで2匹目のメダカが白くなる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Flyweight input test");
            GP13.GamePatterns13Scene scene = root.AddComponent<GP13.GamePatterns13Scene>();
            yield return null;
            Assert.That(scene.MaterialCount(), Is.EqualTo(2));
            yield return Tap(keyboard.spaceKey);
            Assert.That(scene.MaterialCount(), Is.EqualTo(3));
        }
    }
}
