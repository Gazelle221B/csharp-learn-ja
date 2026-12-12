using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using GP15 = CSharpLearn.GamePatterns.DataLocality;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第15回(データの局所性)のテストです。この回の場面はキーを使いません。
    public sealed class GamePatterns15Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP15.GamePatterns15Scene NewScene()
        {
            root = new GameObject("Data locality test");
            return root.AddComponent<GP15.GamePatterns15Scene>();
        }

        [UnityTest] public IEnumerator GP15_雨粒48個の値はstructの配列に並ぶ()
        {
            GP15.GamePatterns15Scene scene = NewScene();
            yield return null;
            Assert.That(typeof(GP15.Drop).IsValueType, Is.True, "Drop は struct のはずです。");
            Assert.That(scene.Drops.Length, Is.EqualTo(48));
            for (int i = 0; i < scene.Drops.Length; i++)
            {
                Assert.That(scene.Drops[i].Speed, Is.EqualTo(1 + i % 3), $"{i} 番の速さ");
                Assert.That(scene.Drops[i].Y, Is.InRange(GP15.GamePatterns15Scene.Ground, GP15.GamePatterns15Scene.Top));
            }
        }

        [UnityTest] public IEnumerator GP15_Fallは配列の中のYを速さだけ減らし位置に書き写す()
        {
            GP15.GamePatterns15Scene scene = NewScene();
            yield return null;
            scene.enabled = false; // Update で進まないように止めて、自分で進めます
            float[] before = new float[scene.Drops.Length];
            for (int i = 0; i < before.Length; i++) before[i] = scene.Drops[i].Y;
            scene.Fall(0.1f);
            scene.WriteViews();
            int checkedDrops = 0;
            for (int i = 0; i < before.Length; i++)
            {
                float expected = before[i] - scene.Drops[i].Speed * 0.1f;
                if (expected < GP15.GamePatterns15Scene.Ground) continue; // 地面を越えたものは次のテストで確かめる
                Assert.That(scene.Drops[i].Y, Is.EqualTo(expected).Within(0.0001f), $"{i} 番の高さ");
                checkedDrops++;
            }
            TestContext.Out.WriteLine($"[measure] GP15 checked={checkedDrops}");
            Assert.That(checkedDrops, Is.GreaterThan(30));
            for (int i = 0; i < scene.Drops.Length; i++)
            {
                Assert.That(scene.Views[i].localPosition.y, Is.EqualTo(scene.Drops[i].Y).Within(0.0001f), $"{i} 番の見た目の高さ");
                Assert.That(scene.Views[i].localPosition.x, Is.EqualTo(i * GP15.GamePatterns15Scene.Spacing).Within(0.0001f));
            }
        }

        [UnityTest] public IEnumerator GP15_地面より下へ行った雨粒は上へ戻る()
        {
            GP15.GamePatterns15Scene scene = NewScene();
            yield return null;
            scene.enabled = false;
            for (int step = 0; step < 200; step++)
            {
                scene.Fall(0.05f);
                foreach (GP15.Drop drop in scene.Drops)
                    Assert.That(drop.Y, Is.InRange(GP15.GamePatterns15Scene.Ground, GP15.GamePatterns15Scene.Top));
            }
            scene.Drops[0].Y = GP15.GamePatterns15Scene.Ground + 0.01f;
            scene.Fall(0.1f); // 速さ 1 で 0.1 下がり、地面を越える
            Assert.That(scene.Drops[0].Y, Is.EqualTo(GP15.GamePatterns15Scene.Top - 0.09f).Within(0.0001f));
        }

        [UnityTest] public IEnumerator GP15_Updateで雨粒が動く()
        {
            GP15.GamePatterns15Scene scene = NewScene();
            yield return null;
            float before = scene.Drops[5].Y;
            for (int i = 0; i < 5; i++) yield return null;
            Assert.That(scene.Drops[5].Y, Is.Not.EqualTo(before));
            Assert.That(scene.Views[5].localPosition.y, Is.EqualTo(scene.Drops[5].Y).Within(0.0001f));
        }
    }
}
