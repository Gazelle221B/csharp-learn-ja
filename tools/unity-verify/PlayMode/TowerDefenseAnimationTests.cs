using NUnit.Framework;
using UnityEngine;
using A = CSharpLearn.TowerDefense.Animation;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class TowerDefenseAnimationTests
    {
        GameObject root;
        A.Enemy enemy;
        A.EnemyAnimationConfig configuration;

        [SetUp]
        public void SetUp()
        {
            root = new GameObject("Animated enemy test");
            enemy = root.AddComponent<A.Enemy>();
            enemy.Initialize(1f, 1f, 0f);
            enemy.SpawnOn(new A.GameBoard(5, 3)[0]);
        }

        [TearDown]
        public void TearDown()
        {
            Object.DestroyImmediate(root);
            if (configuration) Object.DestroyImmediate(configuration);
        }

        [Test]
        public void TD06_登場中は狙えず半秒後に移動を始める()
        {
            Vector3 start = root.transform.position;
            Assert.That(enemy.CurrentAnimation, Is.EqualTo(A.EnemyAnimator.Clip.Intro));
            Assert.That(enemy.Target.GetComponent<Collider>().enabled, Is.False);
            enemy.ApplyDamage(20f);
            enemy.GameUpdate(0.25f);
            Assert.That(root.transform.position, Is.EqualTo(start));
            Assert.That(enemy.Health, Is.EqualTo(100f));
            Assert.That(enemy.AnimatedModel.localScale.x, Is.EqualTo(0.25f).Within(0.001f));
            enemy.GameUpdate(0.25f);
            Assert.That(enemy.CurrentAnimation, Is.EqualTo(A.EnemyAnimator.Clip.Move));
            Assert.That(enemy.IsValidTarget, Is.True);
            Assert.That(enemy.Target.GetComponent<Collider>().enabled, Is.True);
        }

        [Test]
        public void TD06_切替は十分の一秒で重みが半々になり五分の一秒で完了する()
        {
            enemy.GameUpdate(0.5f);
            enemy.GameUpdate(0.1f);
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Intro), Is.EqualTo(0.5f).Within(0.00001f));
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Move), Is.EqualTo(0.5f).Within(0.00001f));
            enemy.GameUpdate(0.1f);
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Intro), Is.Zero);
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Move), Is.EqualTo(1f));
        }

        [Test]
        public void TD06_移動の再生速度は移動速度を体の大きさで割る()
        {
            enemy.Initialize(0.5f, 1.5f, 0f);
            enemy.SpawnOn(new A.GameBoard(5, 3)[0]);
            enemy.GameUpdate(0.5f);
            Assert.That(enemy.Animation.MoveSpeed, Is.EqualTo(3d).Within(0.00001d));
            enemy.GameUpdate(0.1f);
            Assert.That(enemy.AnimationTime, Is.EqualTo(0.3d).Within(0.00001d));
            enemy.GameUpdate(0.1f);
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Move), Is.EqualTo(1f));
            Assert.That(enemy.AnimatedModel.localScale,
                Is.EqualTo(Vector3.one * 0.5f));
        }

        [Test]
        public void TD06_倒れる敵は狙いから外れ一秒間表示してから回収する()
        {
            enemy.GameUpdate(0.5f);
            enemy.ApplyDamage(100f);
            Assert.That(enemy.GameUpdate(0f), Is.True);
            Assert.That(enemy.CurrentAnimation, Is.EqualTo(A.EnemyAnimator.Clip.Dying));
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Intro), Is.Zero);
            Assert.That(enemy.IsValidTarget, Is.False);
            Assert.That(enemy.Target.GetComponent<Collider>().enabled, Is.False);
            Assert.That(enemy.GameUpdate(0.5f), Is.True);
            Assert.That(enemy.AnimatedModel.localPosition.z, Is.EqualTo(0.5f).Within(0.001f));
            Assert.That(Mathf.DeltaAngle(enemy.AnimatedModel.localEulerAngles.x, 90f), Is.Zero.Within(0.01f));
            Assert.That(enemy.GameUpdate(0.499f), Is.True);
            Assert.That(enemy.GameUpdate(0.0011f), Is.False);
            Assert.That(enemy.IsAlive, Is.False);
        }

        [Test]
        public void TD06_到着後の退場は体力を一度だけ減らし終了まで敵が残る()
        {
            var gameRoot = new GameObject("Destination game");
            try
            {
                var game = gameRoot.AddComponent<A.Game>();
                game.AutomaticUpdate = false;
                game.Configure(3, 3);
                enemy.Owner = game;
                enemy.Initialize(1f, 1f, 0f);
                enemy.SpawnOn(game.Board[1]);
                int health = game.PlayerHealth;
                enemy.GameUpdate(0.5f);
                for (int i = 0; i < 200 && enemy.CurrentAnimation != A.EnemyAnimator.Clip.Outro; i++)
                    enemy.GameUpdate(0.01f);
                Assert.That(enemy.CurrentAnimation, Is.EqualTo(A.EnemyAnimator.Clip.Outro));
                Assert.That(game.PlayerHealth, Is.EqualTo(health - 1));
                Assert.That(enemy.IsAlive, Is.True);
                Assert.That(enemy.IsValidTarget, Is.False);
                enemy.GameUpdate(0.9f);
                Assert.That(game.PlayerHealth, Is.EqualTo(health - 1));
                Assert.That(enemy.GameUpdate(0.1001f), Is.False);
                Assert.That(game.PlayerHealth, Is.EqualTo(health - 1));
            }
            finally { Object.DestroyImmediate(gameRoot); }
        }

        [Test]
        public void TD06_グラフを失っても時刻を復元し再利用では登場へ戻す()
        {
            var defaults = Resources.Load<A.EnemyAnimationConfig>("TowerDefenseAnimation/CubeAnimations");
            configuration = ScriptableObject.CreateInstance<A.EnemyAnimationConfig>();
            configuration.Configure(defaults.Move, defaults.Intro, defaults.Outro, defaults.Dying, 1f,
                Resources.Load<AnimationClip>("TowerDefenseAnimation/EnemyAppear"),
                Resources.Load<AnimationClip>("TowerDefenseAnimation/EnemyDisappear"));
            enemy.ConfigureAnimation(configuration);
            enemy.Initialize(1f, 1f, 0f);
            enemy.SpawnOn(new A.GameBoard(5, 3)[0]);
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Appear), Is.EqualTo(1f));
            enemy.GameUpdate(0.5f);
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Appear), Is.Zero);
            enemy.ApplyDamage(100f);
            enemy.GameUpdate(0f);
            Assert.That(enemy.Animation.DisappearDelay, Is.EqualTo(0.5d).Within(0.00001d));
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Disappear), Is.EqualTo(1f));
            enemy.GameUpdate(0.4f);
            enemy.Animation.Destroy();
            enemy.GameUpdate(0.1f);
            Assert.That(enemy.CurrentAnimation, Is.EqualTo(A.EnemyAnimator.Clip.Dying));
            Assert.That(enemy.AnimationTime, Is.EqualTo(0.5d).Within(0.00001d));
            Assert.That(enemy.Animation.DisappearDelay, Is.EqualTo(0.5d).Within(0.00001d));
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Disappear), Is.EqualTo(1f));
            enemy.Reclaim();
            enemy.Initialize(1f, 1f, 0f);
            enemy.SpawnOn(new A.GameBoard(5, 3)[0]);
            Assert.That(enemy.CurrentAnimation, Is.EqualTo(A.EnemyAnimator.Clip.Intro));
            Assert.That(enemy.AnimationTime, Is.Zero);
            Assert.That(enemy.AnimationWeight(A.EnemyAnimator.Clip.Dying), Is.Zero);
            Assert.That(enemy.Health, Is.EqualTo(100f));
            Assert.That(enemy.IsValidTarget, Is.False);
        }
    }
}
