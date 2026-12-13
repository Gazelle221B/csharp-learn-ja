using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.TestTools;
using GP19 = CSharpLearn.GamePatterns.ServiceLocator;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第19回(サービスロケーター)のテストです。
    // 案内所 Services は static なので、テストの終わりに何もしない代役へ戻します。
    public sealed class GamePatterns19Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.DestroyImmediate(root);
            GP19.Services.Provide(null);
        }

        GP19.GamePatterns19Scene NewScene()
        {
            root = new GameObject("Service locator test");
            return root.AddComponent<GP19.GamePatterns19Scene>();
        }

        [UnityTest] public IEnumerator GP19_場面は本物の音の係を登録し音は0_3秒の1チャンネル()
        {
            GP19.GamePatterns19Scene scene = NewScene();
            yield return null;
            Assert.That(GP19.Services.Sound, Is.SameAs(scene.Player));
            Assert.That(scene.Muted, Is.False);
            Assert.That(scene.Player.Played, Is.EqualTo(0), "Space を押す前は鳴らさないはずです。");
            Assert.That(scene.Clip.frequency, Is.EqualTo(GP19.GamePatterns19Scene.SampleRate));
            Assert.That(scene.Clip.channels, Is.EqualTo(1));
            Assert.That(scene.Clip.samples, Is.EqualTo(13230));
            Assert.That(scene.Clip.length, Is.EqualTo(0.3f).Within(0.001f));
            Assert.That(scene.Speaker.sharedMaterial, Is.SameAs(scene.Real));
        }

        [UnityTest] public IEnumerator GP19_本物と代役を入れ替えると受ける係が変わり印の色も変わる()
        {
            GP19.GamePatterns19Scene scene = NewScene();
            yield return null;
            scene.Ring();
            scene.ToggleMute();
            Assert.That(GP19.Services.Sound, Is.SameAs(GP19.Services.Silent));
            scene.Ring();
            scene.ToggleMute();
            scene.Ring();
            yield return null;
            TestContext.Out.WriteLine($"[measure] GP19 played={scene.Player.Played} silent={scene.SilentCalls} marks={scene.Marks}");
            Assert.That(scene.Player.Played, Is.EqualTo(2), "本物が受けたのは 1 回目と 3 回目のはずです。");
            Assert.That(scene.SilentCalls, Is.EqualTo(1), "代役が受けたのは 2 回目のはずです。");
            Assert.That(scene.Received, Is.EqualTo(new[] { true, false, true }));
            Assert.That(scene.Marks, Is.EqualTo(3));
            Assert.That(scene.Rings, Is.EqualTo(3), "鈴は、受ける係がどちらでも 3 回鳴らしたはずです。");
            Assert.That(scene.Speaker.sharedMaterial, Is.SameAs(scene.Real));
            scene.ToggleMute();
            yield return null;
            Assert.That(scene.Speaker.sharedMaterial, Is.SameAs(scene.Silent), "代役のときは、スピーカーが灰色のはずです。");
        }

        [UnityTest] public IEnumerator GP19_鈴は鳴らすと揺れ1秒ほどで止まる()
        {
            GP19.GamePatterns19Scene scene = NewScene();
            yield return null;
            Assert.That(scene.Bell.localEulerAngles.z, Is.EqualTo(0f).Within(0.01f));
            scene.Ring();
            for (int i = 0; i < 5; i++) yield return null;
            float tilt = Mathf.DeltaAngle(0f, scene.Bell.localEulerAngles.z);
            TestContext.Out.WriteLine($"[measure] GP19 tilt-after-5-frames={tilt:F2}");
            Assert.That(Mathf.Abs(tilt), Is.GreaterThan(0.5f), "鳴らした直後は揺れているはずです。");
            yield return new WaitForSeconds(1.2f);
            Assert.That(Mathf.DeltaAngle(0f, scene.Bell.localEulerAngles.z), Is.EqualTo(0f).Within(0.01f), "しばらくすると止まるはずです。");
        }

        [UnityTest] public IEnumerator GP19_場面が消えると案内所は代役に戻り頼んでも止まらない()
        {
            GP19.GamePatterns19Scene scene = NewScene();
            yield return null;
            Object.Destroy(root);
            yield return null;
            Assert.That(GP19.Services.Sound, Is.SameAs(GP19.Services.Silent), "場面の OnDestroy で、代役に戻すはずです。");
            int before = GP19.Services.Silent.Calls;
            Assert.DoesNotThrow(() => GP19.Services.Sound.Play("ちりん"));
            Assert.That(GP19.Services.Silent.Calls, Is.EqualTo(before + 1));
        }

        [UnityTest] public IEnumerator GP19_消えたAudioSourceを指す係を残すと頼んだときに例外になる()
        {
            // 場面の OnDestroy で戻さなかった場合と同じ状態を作ります。
            var holder = new GameObject("Short-lived speaker");
            AudioSource source = holder.AddComponent<AudioSource>();
            AudioClip clip = AudioClip.Create("Test chime", 441, 1, 44100, false);
            GP19.Services.Provide(new GP19.AudioSoundPlayer(source, clip));
            Assert.DoesNotThrow(() => GP19.Services.Sound.Play("ちりん"), "AudioSource があるうちは鳴らせるはずです。");
            Object.Destroy(holder);
            yield return null;
            Assert.Throws<MissingReferenceException>(() => GP19.Services.Sound.Play("ちりん"), "消えた AudioSource では鳴らせないはずです。");
            GP19.Services.Provide(null);
            Object.Destroy(clip);
        }

        [Test] public void GP19_登録にnullを渡すと何もしない代役になる()
        {
            GP19.Services.Provide(null);
            Assert.That(GP19.Services.Sound, Is.SameAs(GP19.Services.Silent));
            Assert.That(GP19.Services.Sound, Is.InstanceOf<GP19.SilentSoundPlayer>());
        }
    }

    public sealed class GamePatterns19InputTests : InputTestFixture
    {
        GameObject root;

        [TearDown]
        public override void TearDown()
        {
            if (root != null) Object.DestroyImmediate(root);
            GP19.Services.Provide(null);
            base.TearDown();
        }

        IEnumerator Tap(ButtonControl key)
        {
            Press(key);
            yield return null;
            Release(key);
            yield return null;
        }

        [UnityTest] public IEnumerator GP19_SpaceとMで鳴らし本物と代役を入れ替える()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            root = new GameObject("Service locator input test");
            GP19.GamePatterns19Scene scene = root.AddComponent<GP19.GamePatterns19Scene>();
            yield return null;
            yield return Tap(keyboard.spaceKey);
            yield return Tap(keyboard.mKey);
            Assert.That(scene.Muted, Is.True, "M で代役に替わるはずです。");
            yield return Tap(keyboard.spaceKey);
            yield return Tap(keyboard.spaceKey);
            Assert.That(scene.Player.Played, Is.EqualTo(1));
            Assert.That(scene.SilentCalls, Is.EqualTo(2));
            Assert.That(scene.Received, Is.EqualTo(new[] { true, false, false }));
            yield return Tap(keyboard.mKey);
            Assert.That(scene.Muted, Is.False, "もう一度 M で本物に戻るはずです。");
        }
    }
}
