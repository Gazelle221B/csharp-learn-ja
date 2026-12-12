using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP17 = CSharpLearn.GamePatterns.SpatialPartition;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第17回(空間分割)のテストです。
    public sealed class GamePatterns17Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP17.GamePatterns17Scene NewScene()
        {
            root = new GameObject("Spatial partition test");
            return root.AddComponent<GP17.GamePatterns17Scene>();
        }

        static string Places(List<GP17.Pigeon> pigeons) => string.Join(" ", pigeons.Select(pigeon => $"({pigeon.X}, {pigeon.Y})"));

        [UnityTest] public IEnumerator GP17_はじめの位置ではgrid_csの1フレーム目と同じ結果()
        {
            GP17.GamePatterns17Scene scene = NewScene();
            yield return null;
            TestContext.Out.WriteLine($"[measure] GP17 near={Places(scene.Near)} visited={scene.Visited} compared={scene.Compared}");
            Assert.That(scene.Pigeons.Count, Is.EqualTo(40));
            Assert.That((scene.ChildX, scene.ChildY), Is.EqualTo((2, 3)));
            // grid.out の 1 行目: 近いハト (2, 2) (0, 3) (3, 4)  調べた区画 4・比べた 9 羽
            Assert.That(Places(scene.Near), Is.EqualTo("(2, 2) (0, 3) (3, 4)"));
            Assert.That(scene.Visited, Is.EqualTo(4));
            Assert.That(scene.Compared, Is.EqualTo(9));
        }

        [UnityTest] public IEnumerator GP17_どの位置でも全部と比べた結果と同じで比べる数は40より少ない()
        {
            GP17.GamePatterns17Scene scene = NewScene();
            yield return null;
            int most = 0;
            for (int y = 0; y < GP17.GamePatterns17Scene.Size; y++)
            {
                for (int x = 0; x < GP17.GamePatterns17Scene.Size; x++)
                {
                    List<GP17.Pigeon> byGrid = scene.FindNear(x, y);
                    List<GP17.Pigeon> byAll = scene.Pigeons
                        .Where(pigeon => pigeon.IsNear(x, y, GP17.GamePatterns17Scene.Radius))
                        .OrderBy(pigeon => pigeon.Y).ThenBy(pigeon => pigeon.X).ToList();
                    Assert.That(Places(byGrid), Is.EqualTo(Places(byAll)), $"子ども ({x}, {y})");
                    most = Mathf.Max(most, scene.Compared);
                }
            }
            TestContext.Out.WriteLine($"[measure] GP17 most-compared={most}");
            Assert.That(most, Is.LessThan(40));
        }

        [UnityTest] public IEnumerator GP17_近いハトだけ色が変わり動くと付け替わる()
        {
            GP17.GamePatterns17Scene scene = NewScene();
            yield return null;
            Material Flying() => scene.Near[0].Renderer.sharedMaterial;
            Material flying = Flying();
            foreach (GP17.Pigeon pigeon in scene.Pigeons)
            {
                bool near = scene.Near.Contains(pigeon);
                Assert.That(pigeon.Renderer.sharedMaterial == flying, Is.EqualTo(near), $"({pigeon.X}, {pigeon.Y})");
            }
            // (2, 3) から (6, 5) へ動く(grid.out の 2 行目)
            for (int i = 0; i < 4; i++) scene.MoveChild(1, 0);
            scene.MoveChild(0, 1);
            scene.MoveChild(0, 1);
            Assert.That(Places(scene.Near), Is.EqualTo("(6, 3) (5, 5) (8, 5) (6, 7)"));
            Assert.That(scene.Compared, Is.EqualTo(10));
            foreach (GP17.Pigeon pigeon in scene.Pigeons)
                Assert.That(pigeon.Renderer.sharedMaterial == flying, Is.EqualTo(scene.Near.Contains(pigeon)), $"({pigeon.X}, {pigeon.Y})");
            Transform child = root.transform.Find("Child");
            Assert.That(child.localPosition.x, Is.EqualTo(6f).Within(0.001f));
            Assert.That(child.localPosition.y, Is.EqualTo(-5f).Within(0.001f));
        }

        [UnityTest] public IEnumerator GP17_子どもは公園の外へ出ない()
        {
            GP17.GamePatterns17Scene scene = NewScene();
            yield return null;
            for (int i = 0; i < 20; i++) scene.MoveChild(-1, -1);
            Assert.That((scene.ChildX, scene.ChildY), Is.EqualTo((0, 0)));
            for (int i = 0; i < 20; i++) scene.MoveChild(1, 1);
            Assert.That((scene.ChildX, scene.ChildY), Is.EqualTo((15, 15)));
        }
    }

    public sealed class GamePatterns17InputTests : InputTestFixture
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

        [UnityTest] public IEnumerator GP17_矢印キーで子どもが1マス動く()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Spatial partition input test");
            GP17.GamePatterns17Scene scene = root.AddComponent<GP17.GamePatterns17Scene>();
            yield return null;
            yield return Tap(keyboard.rightArrowKey);
            Assert.That((scene.ChildX, scene.ChildY), Is.EqualTo((3, 3)));
            yield return Tap(keyboard.downArrowKey);
            Assert.That((scene.ChildX, scene.ChildY), Is.EqualTo((3, 4)), "下の矢印で y が 1 増えるはずです。");
            yield return Tap(keyboard.upArrowKey);
            yield return Tap(keyboard.leftArrowKey);
            Assert.That((scene.ChildX, scene.ChildY), Is.EqualTo((2, 3)));
            Assert.That(scene.Near.Count, Is.EqualTo(3));
        }
    }
}
