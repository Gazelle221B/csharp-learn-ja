using System.Collections;
using System.Text;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using GP03 = CSharpLearn.GamePatterns.DoubleBuffer;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第3回(二重バッファー)のテストです。
    // 電飾の列を 1 歩ずつ進め、ページの C# の例と同じ並びになることと、配列が入れ替わることを確かめます。
    public sealed class GamePatterns03Tests
    {
        GameObject root;
        float previousCapture;

        [SetUp] public void SetUp() => previousCapture = Time.captureDeltaTime;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
            Time.captureDeltaTime = previousCapture;
        }

        // 時間では進めず、Step() だけで進める列を作ります。
        GP03.LampStrip NewStrip(bool inPlace)
        {
            root = new GameObject("Lamp test");
            root.SetActive(false);
            var strip = root.AddComponent<GP03.LampStrip>();
            strip.Count = 9;
            strip.InPlace = inPlace;
            strip.Interval = 1000f;
            root.SetActive(true);
            return strip;
        }

        static string Draw(GP03.LampStrip strip)
        {
            var text = new StringBuilder();
            foreach (bool on in strip.Current) text.Append(on ? '*' : '.');
            return text.ToString();
        }

        [Test] public void GP03_二重バッファーでは1歩で両隣へ1つずつ広がる()
        {
            GP03.LampStrip strip = NewStrip(false);
            Assert.That(Draw(strip), Is.EqualTo("....*...."));
            string[] expected = { "...*.*...", "..*...*..", ".*.*.*.*.", "*.......*" };
            foreach (string pattern in expected)
            {
                strip.Step();
                Assert.That(Draw(strip), Is.EqualTo(pattern), "ページの lamps-two-arrays.cs と同じ並びのはずです。");
            }
        }

        [Test] public void GP03_1つの配列のまま書き換えると右側が全部点く()
        {
            GP03.LampStrip strip = NewStrip(true);
            strip.Step();
            Assert.That(Draw(strip), Is.EqualTo("...******"), "ページの lamps-one-array.cs と同じ、正しくない並びのはずです。");
        }

        [Test] public void GP03_入れ替えると読む配列と書く配列が交代する()
        {
            GP03.LampStrip strip = NewStrip(false);
            bool[] first = strip.CurrentBuffer;
            bool[] second = strip.NextBuffer;
            Assert.That(first, Is.Not.SameAs(second));
            strip.Step();
            Assert.That(strip.CurrentBuffer, Is.SameAs(second), "書き終えた配列が、次に読む配列になるはずです。");
            Assert.That(strip.NextBuffer, Is.SameAs(first), "中身は写さず、指す先だけを入れ替えるはずです。");
            strip.Step();
            Assert.That(strip.CurrentBuffer, Is.SameAs(first));
        }

        [UnityTest] public IEnumerator GP03_時間がたつと決まった間隔で進み電球の色も変わる()
        {
            Time.captureDeltaTime = 0.05f;
            root = new GameObject("Lamp scene test");
            var scene = root.AddComponent<GP03.GamePatterns03Scene>();
            GP03.LampStrip strip = scene.Buffered;
            yield return null;
            int start = strip.Steps;
            for (int i = 0; i < 10; i++) yield return null;
            Assert.That(strip.Steps - start, Is.InRange(1, 3), "0.25 秒ごとに 1 歩なので、0.5 秒で 2 歩ほどのはずです。");
            for (int i = 0; i < strip.Lamps.Count; i++)
            {
                Material expected = strip.Current[i] ? strip.OnMaterial : strip.OffMaterial;
                Assert.That(strip.Lamps[i].sharedMaterial, Is.SameAs(expected), $"{i} 番目の電球の色が、今の様子と合っていません。");
            }
            Assert.That(scene.OneArray.Steps, Is.EqualTo(strip.Steps), "2 本の列は同じ間隔で進むはずです。");
        }
    }
}
