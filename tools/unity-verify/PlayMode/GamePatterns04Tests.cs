using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP04 = CSharpLearn.GamePatterns.Command;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第4回(コマンド)のテストです。
    // 命令を Run・Undo・Redo で直接動かし、花壇の文字(Draw)と山の数を確かめます。
    public sealed class GamePatterns04Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
        }

        GP04.GamePatterns04Scene NewScene()
        {
            root = new GameObject("Command test");
            return root.AddComponent<GP04.GamePatterns04Scene>();
        }

        [UnityTest] public IEnumerator GP04_命令を順にすると花壇がページの例と同じになる()
        {
            GP04.GamePatterns04Scene scene = NewScene();
            yield return null;
            GP04.GardenInput input = scene.Controller;
            input.Run(new GP04.MoveCommand(1));
            input.Run(new GP04.PlantCommand('r'));
            input.Run(new GP04.MoveCommand(1));
            input.Run(new GP04.PlantCommand('y'));
            yield return null;
            TestContext.Out.WriteLine($"[measure] GP04 garden={scene.Garden.Draw()}");
            Assert.That(scene.Garden.Draw(), Is.EqualTo(".r[y]..."), "command.cs の drdy と同じ並びのはずです。");
            Assert.That(input.DoneCount, Is.EqualTo(4));
        }

        [UnityTest] public IEnumerator GP04_取り消すと前の様子に戻りやり直すと元に戻る()
        {
            GP04.GamePatterns04Scene scene = NewScene();
            yield return null;
            GP04.GardenInput input = scene.Controller;
            input.Run(new GP04.PlantCommand('r'));
            input.Run(new GP04.PlantCommand('y')); // 同じ区画に植え直す
            input.Undo();
            Assert.That(scene.Garden.Draw(), Is.EqualTo("[r]....."), "取り消すと、植え直す前の赤に戻るはずです。");
            input.Undo();
            Assert.That(scene.Garden.Draw(), Is.EqualTo("[.]....."));
            Assert.That(input.UndoneCount, Is.EqualTo(2));
            input.Redo();
            input.Redo();
            Assert.That(scene.Garden.Draw(), Is.EqualTo("[y]....."));
            Assert.That(input.DoneCount, Is.EqualTo(2));
        }

        [UnityTest] public IEnumerator GP04_新しい命令をするとやり直しの山は空になる()
        {
            GP04.GamePatterns04Scene scene = NewScene();
            yield return null;
            GP04.GardenInput input = scene.Controller;
            input.Run(new GP04.MoveCommand(1));
            input.Undo();
            Assert.That(input.UndoneCount, Is.EqualTo(1));
            input.Run(new GP04.PlantCommand('r'));
            Assert.That(input.UndoneCount, Is.EqualTo(0), "新しい命令をすると、やり直しの山は空にします。");
            input.Redo(); // 何も起きない
            Assert.That(scene.Garden.Draw(), Is.EqualTo("[r]....."));
        }

        [UnityTest] public IEnumerator GP04_端では動かずに取り消しても位置が合う()
        {
            GP04.GamePatterns04Scene scene = NewScene();
            yield return null;
            GP04.GardenInput input = scene.Controller;
            input.Run(new GP04.MoveCommand(-1)); // 左端なので動かない
            Assert.That(scene.Garden.Position, Is.EqualTo(0));
            input.Undo();
            Assert.That(scene.Garden.Position, Is.EqualTo(0), "動く前の位置(0)を覚えているので、取り消しても 0 のままです。");
        }

        [UnityTest] public IEnumerator GP04_花の見た目が区画の文字と合う()
        {
            GP04.GamePatterns04Scene scene = NewScene();
            yield return null;
            scene.Controller.Run(new GP04.PlantCommand('y'));
            yield return null;
            Transform flower = root.transform.Find("Flower");
            Assert.That(flower, Is.Not.Null);
            Assert.That(flower.gameObject.activeSelf, Is.True, "左端に植えたので、左端の花が見えるはずです。");
            Assert.That(flower.GetComponent<Renderer>().sharedMaterial, Is.SameAs(scene.Garden.YellowMaterial));
        }
    }

    // キーを付け替えても同じ命令が動くことを、Input System の試験用キーボードで確かめます。
    public sealed class GamePatterns04InputTests : InputTestFixture
    {
        GameObject root;

        [TearDown]
        public override void TearDown()
        {
            if (root != null) Object.DestroyImmediate(root);
            base.TearDown();
        }

        // 押した次のフレームに Update が押されたことを見て、その後で離します(第1回のテストと同じ押し方です)。
        IEnumerator Tap(ButtonControl key)
        {
            Press(key);
            yield return null;
            Release(key);
            yield return null;
        }

        GP04.GamePatterns04Scene NewScene()
        {
            root = new GameObject("Command input test");
            return root.AddComponent<GP04.GamePatterns04Scene>();
        }

        [UnityTest] public IEnumerator GP04_キーで動いて植えてZで取り消せる()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            GP04.GamePatterns04Scene scene = NewScene();
            yield return null;
            yield return Tap(keyboard.dKey);
            yield return Tap(keyboard.rKey);
            Assert.That(scene.Garden.Draw(), Is.EqualTo(".[r]...."));
            yield return Tap(keyboard.zKey);
            Assert.That(scene.Garden.Draw(), Is.EqualTo(".[.]...."), "Z で、植えたのを取り消すはずです。");
            yield return Tap(keyboard.xKey);
            Assert.That(scene.Garden.Draw(), Is.EqualTo(".[r]...."), "X で、やり直すはずです。");
        }

        [UnityTest] public IEnumerator GP04_付け替えた後は新しいキーで同じ命令が動く()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            GP04.GamePatterns04Scene scene = NewScene();
            scene.Controller.Rebind(Key.D, Key.L);
            yield return null;
            yield return Tap(keyboard.dKey);
            Assert.That(scene.Garden.Position, Is.EqualTo(0), "付け替えた後の D には、もう命令がありません。");
            yield return Tap(keyboard.lKey);
            Assert.That(scene.Garden.Position, Is.EqualTo(1), "L で、右へ 1 つの命令が動くはずです。");
        }
    }
}
