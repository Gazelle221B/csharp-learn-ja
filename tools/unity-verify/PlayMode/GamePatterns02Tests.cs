using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using GP02 = CSharpLearn.GamePatterns.UpdateMethod;

namespace UnityVerify
{
    // ゲームプログラミングのパターン 第2回(毎フレームの更新)のテストです。
    // ロケット・火花・煙が、それぞれ自分の Update(LateUpdate)で動くことを、フレームを進めて確かめます。
    public sealed class GamePatterns02Tests
    {
        GameObject root;
        GP02.FireworksShow show;
        float previousCapture;

        [SetUp] public void SetUp()
        {
            previousCapture = Time.captureDeltaTime;
            root = new GameObject("Update Method test");
            show = root.AddComponent<GP02.FireworksShow>();
            show.AutoLaunch = false;
        }

        [TearDown] public void TearDown()
        {
            if (root != null) Object.Destroy(root);
            Time.captureDeltaTime = previousCapture;
        }

        int Count<T>() where T : Component => root.GetComponentsInChildren<T>().Length;

        [UnityTest] public IEnumerator GP02_ロケットは自分のUpdateで毎フレーム上がる()
        {
            Time.captureDeltaTime = 0.02f;
            GP02.Rocket rocket = show.Launch(0f);
            yield return null;
            float start = rocket.transform.localPosition.y;
            for (int i = 0; i < 5; i++) yield return null;
            float risen = rocket.transform.localPosition.y - start;
            TestContext.Out.WriteLine($"[measure] GP02 risen={risen:F4}");
            Assert.That(risen, Is.EqualTo(rocket.Speed * 0.02f * 5).Within(1e-4f), "5 フレームで、速さ × 0.1 秒だけ上がるはずです。");
        }

        [UnityTest] public IEnumerator GP02_決まった高さで火花に分かれて自分は消える()
        {
            Time.captureDeltaTime = 0.05f;
            GP02.Rocket rocket = show.Launch(0f);
            int sparks = rocket.Sparks;
            for (int i = 0; i < 40 && rocket != null; i++) yield return null;
            Assert.That(rocket == null, "高さ 3 に届いたら、ロケットは消えるはずです。");
            Assert.That(Count<GP02.Rocket>(), Is.EqualTo(0));
            Assert.That(Count<GP02.Spark>(), Is.EqualTo(sparks), "ロケットの Update が火花を作ったはずです。");
        }

        [UnityTest] public IEnumerator GP02_火花は寿命が来たら消える()
        {
            Time.captureDeltaTime = 0.05f;
            GP02.Spark spark = show.AddSpark(Vector3.zero, Vector3.right);
            float life = spark.Life;
            yield return null;
            Assert.That(Count<GP02.Spark>(), Is.EqualTo(1));
            for (int i = 0; i < Mathf.CeilToInt(life / 0.05f) + 2; i++) yield return null;
            Assert.That(Count<GP02.Spark>(), Is.EqualTo(0), "残りの時間が尽きた火花は、自分を消すはずです。");
        }

        [UnityTest] public IEnumerator GP02_煙はLateUpdateで動いた後のロケットのすぐ下にいる()
        {
            Time.captureDeltaTime = 0.02f;
            GP02.Rocket rocket = show.Launch(1f);
            GP02.Smoke smoke = root.GetComponentInChildren<GP02.Smoke>();
            yield return null;
            // テストが yield return null から戻るのは、そのフレームの Update の後、LateUpdate の前です
            // (バッチモードでは WaitForEndOfFrame が使えません)。そこで、戻った時点のロケットの高さ
            // (そのフレームで動いた後の高さ)を覚え、次に戻ったときの煙が「覚えた高さ - Gap」にいるかを見ます。
            for (int i = 0; i < 6; i++)
            {
                float rocketAfterUpdate = rocket.transform.localPosition.y;
                yield return null;
                Assert.That(rocket.transform.localPosition.y, Is.GreaterThan(rocketAfterUpdate), "ロケットは毎フレーム上がるはずです。");
                Assert.That(smoke.transform.localPosition.y, Is.EqualTo(rocketAfterUpdate - smoke.Gap).Within(1e-5f),
                    "煙は LateUpdate で、そのフレームで動いた後のロケットを読むはずです。");
            }
        }

        [UnityTest] public IEnumerator GP02_止めたコンポーネントはUpdateされない()
        {
            Time.captureDeltaTime = 0.02f;
            GP02.Rocket rocket = show.Launch(0f);
            yield return null;
            rocket.enabled = false;
            float start = rocket.transform.localPosition.y;
            for (int i = 0; i < 5; i++) yield return null;
            Assert.That(rocket.transform.localPosition.y, Is.EqualTo(start), "enabled が false の間、Update は呼ばれません。");
            rocket.enabled = true;
            yield return null;
            Assert.That(rocket.transform.localPosition.y, Is.GreaterThan(start));
        }
    }
}
