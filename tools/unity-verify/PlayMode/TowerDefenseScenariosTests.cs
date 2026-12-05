using NUnit.Framework;
using UnityEngine;
using S = CSharpLearn.TowerDefense.Scenarios;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class TowerDefenseScenariosTests
    {
        GameObject root;
        S.Game game;
        S.EnemyWave firstWave, secondWave;
        S.GameScenario scenario;
        Random.State randomState;

        [SetUp]
        public void SetUp()
        {
            randomState = Random.state;
            root = new GameObject("Scenario test");
            game = root.AddComponent<S.Game>();
            game.AutomaticUpdate = false;
            game.Configure(11, 11);
            firstWave = ScriptableObject.CreateInstance<S.EnemyWave>();
            secondWave = ScriptableObject.CreateInstance<S.EnemyWave>();
            scenario = ScriptableObject.CreateInstance<S.GameScenario>();
        }

        [TearDown]
        public void TearDown()
        {
            Object.DestroyImmediate(root);
            Object.DestroyImmediate(firstWave);
            Object.DestroyImmediate(secondWave);
            Object.DestroyImmediate(scenario);
            Random.state = randomState;
            Time.timeScale = 1f;
        }

        [Test]
        public void TD05_二体を零秒と半秒に出し最後の待ち時間と余りを返す()
        {
            var sequence = new S.EnemySpawnSequence(null, S.EnemyType.Small, 2, 0.5f);
            var state = sequence.Begin(game);
            Assert.That(state.Progress(0f), Is.EqualTo(-1f));
            Assert.That(game.Enemies.Count, Is.EqualTo(1));
            Assert.That(state.Progress(0.5f), Is.EqualTo(-1f));
            Assert.That(game.Enemies.Count, Is.EqualTo(2));
            Assert.That(state.Progress(0.7f), Is.EqualTo(0.2f).Within(0.00001f));
            Assert.That(state.SpawnedCount, Is.EqualTo(2));
        }

        [Test]
        public void TD05_余り時間を次の波へ渡し同じ設定の別状態は独立する()
        {
            firstWave.Configure(new S.EnemySpawnSequence(null, S.EnemyType.Small, 2, 0.5f));
            secondWave.Configure(new S.EnemySpawnSequence(null, S.EnemyType.Large, 1, 0.5f));
            scenario.Configure(new[] { firstWave, secondWave });
            var first = scenario.Begin(game);
            var second = scenario.Begin(game);
            Assert.That(first.Progress(1.2f), Is.True);
            Assert.That(game.Enemies.Count, Is.EqualTo(3));
            Assert.That(game.Enemies[0].Type, Is.EqualTo(S.EnemyType.Small));
            Assert.That(game.Enemies[1].Type, Is.EqualTo(S.EnemyType.Small));
            Assert.That(game.Enemies[2].Type, Is.EqualTo(S.EnemyType.Large));
            Assert.That(first.WaveIndex, Is.EqualTo(1));
            Assert.That(second.WaveIndex, Is.Zero);
            Assert.That(first.Progress(0.301f), Is.False);
            Assert.That(second.Progress(0f), Is.True);
            Assert.That(game.Enemies.Count, Is.EqualTo(4));
        }

        [Test]
        public void TD05_零周は無限に続き次の周は待ち時間だけ一倍半で進む()
        {
            firstWave.Configure(new S.EnemySpawnSequence(null, S.EnemyType.Medium, 1, 1f));
            scenario.Configure(new[] { firstWave }, 0, 0.5f);
            var state = scenario.Begin(game);
            Assert.That(state.Progress(1f), Is.True);
            Assert.That(state.Cycle, Is.EqualTo(1));
            Assert.That(state.TimeScale, Is.EqualTo(1.5f));
            Assert.That(game.Enemies.Count, Is.EqualTo(2));
            Assert.That(state.Progress(0.5f), Is.True);
            Assert.That(state.Cycle, Is.EqualTo(1));
            Assert.That(state.Progress(0.2f), Is.True);
            Assert.That(state.Cycle, Is.EqualTo(2));
            Assert.That(state.TimeScale, Is.EqualTo(2f));
            Assert.That(state.IsComplete, Is.False);
        }

        [Test]
        public void TD05_出現終了後も敵が残れば勝たず全滅後に盤面と波を初期化する()
        {
            firstWave.Configure(new S.EnemySpawnSequence(null, S.EnemyType.Medium, 1, 0.1f));
            scenario.Configure(new[] { firstWave });
            game.ConfigureScenario(scenario);
            game.Tick(0f);
            S.Game.SpawnExplosion().Initialize(Vector3.zero, 1f);
            game.PerformPrimary(1);
            game.Tick(0.2f);
            Assert.That(game.LastOutcome, Is.EqualTo(S.GameOutcome.None));
            Assert.That(game.ScenarioState.IsComplete, Is.True);
            game.Enemies[0].ApplyDamage(1000f);
            game.Tick(0f);
            Assert.That(game.Enemies.Count, Is.Zero);
            game.Tick(0f);
            Assert.That(game.LastOutcome, Is.EqualTo(S.GameOutcome.Victory));
            Assert.That(game.Enemies.Count, Is.EqualTo(1));
            Assert.That(game.NonEnemies.Count, Is.Zero);
            Assert.That(game.Board[1].ContentType, Is.EqualTo(S.GameTileContentType.Empty));
            Assert.That(game.PlayerHealth, Is.EqualTo(10));
            Assert.That(game.ScenarioState.IsComplete, Is.False);
        }

        [Test]
        public void TD05_到着で体力を一つ減らし次の更新で敗北し開始体力零なら敗北しない()
        {
            game.PlaySpeed = 3f;
            game.TogglePause();
            Assert.That(game.IsPaused, Is.True);
            Assert.That(Time.timeScale, Is.Zero);
            game.TogglePause();
            Assert.That(game.IsPaused, Is.False);
            Assert.That(Time.timeScale, Is.EqualTo(3f));
            game.Configure(3, 3);
            game.StartingPlayerHealth = 1;
            game.ResetGame();
            game.SpawnEnemy().GameUpdate(100f);
            Assert.That(game.PlayerHealth, Is.Zero);
            Assert.That(game.LastOutcome, Is.EqualTo(S.GameOutcome.None));
            game.Tick(0f);
            Assert.That(game.LastOutcome, Is.EqualTo(S.GameOutcome.Defeat));
            Assert.That(game.PlayerHealth, Is.EqualTo(1));
            game.StartingPlayerHealth = 0;
            firstWave.Configure(new S.EnemySpawnSequence(null, S.EnemyType.Medium, 10, 10f));
            scenario.Configure(new[] { firstWave });
            game.ConfigureScenario(scenario);
            game.EnemyReachedDestination();
            game.Tick(0f);
            Assert.That(game.LastOutcome, Is.EqualTo(S.GameOutcome.None));
            Assert.That(game.PlayerHealth, Is.EqualTo(-1));
        }

        [Test]
        public void TD05_三種類の大きさと体力を別々に設定できる()
        {
            var factory = ScriptableObject.CreateInstance<S.EnemyFactory>();
            factory.Container = root.transform;
            try
            {
                factory.ConfigureType(S.EnemyType.Small, Vector2.one * 0.5f, Vector2.one, Vector2.zero, Vector2.one * 73f);
                var small = factory.Get(S.EnemyType.Small);
                var medium = factory.Get(S.EnemyType.Medium);
                var large = factory.Get(S.EnemyType.Large);
                Assert.That(small.Scale, Is.EqualTo(0.5f));
                Assert.That(small.Health, Is.EqualTo(73f));
                Assert.That(medium.Scale, Is.EqualTo(1f));
                Assert.That(medium.Health, Is.EqualTo(100f));
                Assert.That(large.Scale, Is.EqualTo(1.5f));
                Assert.That(large.Health, Is.EqualTo(200f));
                Assert.That(small.Type, Is.EqualTo(S.EnemyType.Small));
            }
            finally { Object.DestroyImmediate(factory); }
        }
    }
}
