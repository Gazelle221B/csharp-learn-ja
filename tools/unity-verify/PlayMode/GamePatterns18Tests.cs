using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using GP18 = CSharpLearn.GamePatterns.Singleton;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第18回(シングルトン)のテストです。
    // SiteBook.Instance は static なので、テストの間で残らないよう、毎回すぐに片付けます。
    public sealed class GamePatterns18Tests
    {
        GameObject root;

        [TearDown] public void TearDown()
        {
            if (root != null) Object.DestroyImmediate(root);
            RemoveBooks();
        }

        internal static void RemoveBooks()
        {
            foreach (GP18.SiteBook book in Object.FindObjectsByType<GP18.SiteBook>(FindObjectsInactive.Include, FindObjectsSortMode.None))
            {
                Object.DestroyImmediate(book.gameObject);
            }
            Assert.That(ReferenceEquals(GP18.SiteBook.Instance, null), Is.True, "片付けた後は、Instance が null に戻るはずです。");
        }

        GP18.GamePatterns18Scene NewScene()
        {
            RemoveBooks();
            root = new GameObject("Singleton test");
            return root.AddComponent<GP18.GamePatterns18Scene>();
        }

        static int Books() => Object.FindObjectsByType<GP18.SiteBook>(FindObjectsSortMode.None).Length;

        [UnityTest] public IEnumerator GP18_予約帳は1冊だけでInstanceから予約しテントの色が変わる()
        {
            GP18.GamePatterns18Scene scene = NewScene();
            yield return null;
            Assert.That(GP18.SiteBook.Instance, Is.Not.Null);
            Assert.That(Books(), Is.EqualTo(1));
            Assert.That(scene.Reserve(3), Is.True, "空いている区画は予約できるはずです。");
            Assert.That(scene.Reserve(3), Is.False, "同じ区画は 2 組に貸さないはずです。");
            yield return null;
            for (int i = 0; i < scene.Tents.Count; i++)
            {
                Assert.That(scene.Tents[i].sharedMaterial, Is.SameAs(i == 2 ? scene.Booked : scene.Free), $"テント {i + 1} の色");
            }
            Assert.That(GP18.SiteBook.Instance.Count, Is.EqualTo(1));
        }

        [UnityTest] public IEnumerator GP18_2冊目は自分を消し1冊目と予約が残る()
        {
            GP18.GamePatterns18Scene scene = NewScene();
            yield return null;
            GP18.SiteBook first = GP18.SiteBook.Instance;
            scene.Reserve(2);
            scene.MakeSecondBook();
            scene.MakeSecondBook();
            yield return null;
            TestContext.Out.WriteLine($"[measure] GP18 books={Books()} refused={first.Refused} marks={scene.Marks}");
            Assert.That(Books(), Is.EqualTo(1), "2 冊目は、作ったフレームの終わりに消えるはずです。");
            Assert.That(GP18.SiteBook.Instance, Is.SameAs(first));
            Assert.That(first.Refused, Is.EqualTo(2));
            Assert.That(first.IsBooked(2), Is.True, "1 冊目の予約は消えないはずです。");
            Assert.That(scene.Marks, Is.EqualTo(2), "赤い印は、断った回数だけ並ぶはずです。");
        }

        [UnityTest] public IEnumerator GP18_予約帳が消えるとInstanceはnullに戻り予約しても止まらない()
        {
            GP18.GamePatterns18Scene scene = NewScene();
            yield return null;
            scene.Reserve(1);
            Object.Destroy(GP18.SiteBook.Instance.gameObject);
            yield return null;
            Assert.That(ReferenceEquals(GP18.SiteBook.Instance, null), Is.True, "OnDestroy で null に戻すはずです。");
            Assert.That(scene.Reserve(1), Is.False);
            yield return null;
            foreach (Renderer tent in scene.Tents) Assert.That(tent.sharedMaterial, Is.SameAs(scene.Free));
        }

        [UnityTest] public IEnumerator GP18_壊れた物を指す変数は等号ではnullだが疑問符ドットは素通りして例外になる()
        {
            NewScene();
            yield return null;
            GP18.SiteBook kept = GP18.SiteBook.Instance; // Instance を戻さなかった場合と同じ状態を、ふつうの変数で作ります
            Object.Destroy(kept.gameObject);
            yield return null;
            Assert.That(kept == null, Is.True, "Unity の == は、壊れた物を null と同じに扱うはずです。");
            Assert.That(ReferenceEquals(kept, null), Is.False, "変数そのものは、まだ壊れた物を指しているはずです。");
            Assert.Throws<MissingReferenceException>(() => _ = kept?.gameObject, "?. は Unity の == を使わないので、素通りして例外になるはずです。");
        }

        [UnityTest] public IEnumerator GP18_DontDestroyOnLoadの予約帳は別の場面を閉じても残り2冊目は消える()
        {
            RemoveBooks();
            var keptObject = new GameObject("Kept Book", typeof(GP18.SiteBook));
            GP18.SiteBook kept = keptObject.GetComponent<GP18.SiteBook>();
            kept.KeepAcrossScenes();
            kept.Reserve(4, "森さん");
            Assert.That(keptObject.scene.name, Is.EqualTo("DontDestroyOnLoad"), "残す物は、専用の場面へ移るはずです。");

            Scene original = SceneManager.GetActiveScene();
            Scene camp = SceneManager.CreateScene("GP18 Camp B");
            SceneManager.SetActiveScene(camp);
            var second = new GameObject("Second Book", typeof(GP18.SiteBook)); // 新しい場面にも予約帳を置いてしまった
            var tent = new GameObject("Tent in B");
            yield return null;
            Assert.That(second == null, Is.True, "新しい場面の 2 冊目は、自分を消すはずです。");
            Assert.That(kept.Refused, Is.EqualTo(1));

            SceneManager.SetActiveScene(original);
            AsyncOperation unload = SceneManager.UnloadSceneAsync(camp);
            while (!unload.isDone) yield return null;
            Assert.That(tent == null, Is.True, "閉じた場面の物は消えるはずです。");
            Assert.That(kept != null, Is.True, "DontDestroyOnLoad の予約帳は残るはずです。");
            Assert.That(GP18.SiteBook.Instance, Is.SameAs(kept));
            Assert.That(kept.IsBooked(4), Is.True, "残った予約帳の中身も、そのままのはずです。");
            Object.DestroyImmediate(keptObject);
        }

        [UnityTest] public IEnumerator GP18_残さない予約帳は場面を閉じると消えInstanceもnullに戻る()
        {
            RemoveBooks();
            Scene original = SceneManager.GetActiveScene();
            Scene camp = SceneManager.CreateScene("GP18 Camp C");
            SceneManager.SetActiveScene(camp);
            var bookObject = new GameObject("Book in C", typeof(GP18.SiteBook));
            SceneManager.SetActiveScene(original);
            yield return null;
            Assert.That(GP18.SiteBook.Instance, Is.SameAs(bookObject.GetComponent<GP18.SiteBook>()));
            AsyncOperation unload = SceneManager.UnloadSceneAsync(camp);
            while (!unload.isDone) yield return null;
            Assert.That(bookObject == null, Is.True);
            Assert.That(ReferenceEquals(GP18.SiteBook.Instance, null), Is.True, "場面を閉じたときの OnDestroy でも、null に戻るはずです。");
        }
    }

    public sealed class GamePatterns18InputTests : InputTestFixture
    {
        GameObject root;

        [TearDown]
        public override void TearDown()
        {
            if (root != null) Object.DestroyImmediate(root);
            GamePatterns18Tests.RemoveBooks();
            base.TearDown();
        }

        IEnumerator Tap(ButtonControl key)
        {
            Press(key);
            yield return null;
            Release(key);
            yield return null;
        }

        [UnityTest] public IEnumerator GP18_キー1と3で予約しBで2冊目を断る()
        {
            Keyboard keyboard = InputSystem.AddDevice<Keyboard>();
            GamePatterns18Tests.RemoveBooks();
            root = new GameObject("Singleton input test");
            GP18.GamePatterns18Scene scene = root.AddComponent<GP18.GamePatterns18Scene>();
            yield return null;
            yield return Tap(keyboard.digit1Key);
            yield return Tap(keyboard.digit3Key);
            yield return Tap(keyboard.digit3Key);
            yield return Tap(keyboard.bKey);
            Assert.That(GP18.SiteBook.Instance.Count, Is.EqualTo(2), "3 を 2 回押しても、予約は 1 つのはずです。");
            Assert.That(GP18.SiteBook.Instance.Refused, Is.EqualTo(1));
            Assert.That(Object.FindObjectsByType<GP18.SiteBook>(FindObjectsSortMode.None).Length, Is.EqualTo(1));
            Assert.That(scene.Tents[0].sharedMaterial, Is.SameAs(scene.Booked));
            Assert.That(scene.Tents[1].sharedMaterial, Is.SameAs(scene.Free));
            Assert.That(scene.Tents[2].sharedMaterial, Is.SameAs(scene.Booked));
            Assert.That(scene.Marks, Is.EqualTo(1));
        }
    }
}
