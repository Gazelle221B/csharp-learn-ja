using NUnit.Framework;
using UnityEngine;
using E = CSharpLearn.TowerDefense.Enemies;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class TowerDefenseEnemiesTests
    {
        GameObject root;
        E.GameBoard board;
        E.Enemy enemy;

        [SetUp]
        public void SetUp()
        {
            root = new GameObject("Enemy test");
            board = new E.GameBoard(5, 3);
            enemy = root.AddComponent<E.Enemy>();
            enemy.Initialize(1f, 1f, 0f);
            enemy.SpawnOn(board[0]);
        }

        [TearDown]
        public void TearDown() => Object.DestroyImmediate(root);

        [Test]
        public void TD02_最後の出現地点は消せず追加した地点だけ消せる()
        {
            Assert.That(board.SpawnPointCount, Is.EqualTo(1));
            Assert.That(board.ToggleSpawnPoint(0), Is.False);
            Assert.That(board.ToggleSpawnPoint(14), Is.True);
            Assert.That(board.SpawnPointCount, Is.EqualTo(2));
            Assert.That(board.ToggleSpawnPoint(0), Is.True);
            Assert.That(board.GetSpawnPoint(0).Index, Is.EqualTo(14));
            board.Reset();
            Assert.That(board.SpawnPointCount, Is.EqualTo(1));
            Assert.That(board.GetSpawnPoint(0).Index, Is.Zero);
        }

        [Test]
        public void TD02_速度一で四分の一秒後は中心から四分の一進む()
        {
            Assert.That(board[0].NextOnPath.Index, Is.EqualTo(1));
            Assert.That(enemy.GameUpdate(0.25f), Is.True);
            Assert.That(enemy.ModelPosition.x, Is.EqualTo(-1.75f).Within(0.00001f));
            Assert.That(enemy.ModelPosition.z, Is.EqualTo(-1f).Within(0.00001f));
            Assert.That(enemy.Progress, Is.EqualTo(0.5f).Within(0.00001f));
            Assert.That(enemy.CurrentTile.Index, Is.Zero);
        }

        [Test]
        public void TD02_半径半分の左折は四分の円周に応じた時間で回る()
        {
            enemy.GameUpdate(1.5f);
            Assert.That(enemy.CurrentTile.Index, Is.EqualTo(2));
            Assert.That(enemy.Turning, Is.EqualTo(E.DirectionChange.TurnLeft));
            Assert.That(enemy.ProgressFactor, Is.EqualTo(4f / Mathf.PI).Within(0.00001f));
            enemy.GameUpdate(Mathf.PI / 8f);
            Assert.That(enemy.Progress, Is.EqualTo(0.5f).Within(0.00001f));
            Assert.That(enemy.ModelPosition.x, Is.EqualTo(-0.1464466f).Within(0.00001f));
            Assert.That(enemy.ModelPosition.z, Is.EqualTo(-0.8535534f).Within(0.00001f));
        }

        [Test]
        public void TD02_横ずれ四分の一で左折の半径と所要時間が増える()
        {
            enemy.Initialize(0.5f, 1f, 0.25f);
            enemy.SpawnOn(board[0]);
            enemy.GameUpdate(1.5f);
            Assert.That(enemy.ProgressFactor, Is.EqualTo(1f / (Mathf.PI * 0.375f)).Within(0.00001f));
            Assert.That(enemy.ModelPosition.z, Is.EqualTo(-1.25f).Within(0.00001f));
            Assert.That(enemy.Scale, Is.EqualTo(0.5f));
        }

        [Test]
        public void TD02_大きな時間を渡しても境の余り時間を保ち目的地の中心で消える()
        {
            Assert.That(enemy.GameUpdate(1.5f + Mathf.PI / 4f + 0.49f), Is.True);
            Assert.That(enemy.CurrentTile.Index, Is.EqualTo(7));
            Assert.That(enemy.ModelPosition.z, Is.EqualTo(-0.01f).Within(0.00001f));
            Assert.That(enemy.GameUpdate(0.02f), Is.False);
            Assert.That(enemy.IsAlive, Is.False);
            Assert.That(root.activeSelf, Is.False);
        }

        [Test]
        public void TD02_出現の端数とリセットが独立し同じフレームに複数出現できる()
        {
            var gameRoot = new GameObject("Spawn accumulation");
            try
            {
                var game = gameRoot.AddComponent<E.Game>();
                game.AutomaticUpdate = false;
                game.SpawnSpeed = 4f;
                game.Tick(0.6f);
                Assert.That(game.Enemies.Count, Is.EqualTo(2));
                Assert.That(game.SpawnProgress, Is.EqualTo(0.4f).Within(0.00001f));
                game.ResetGame();
                Assert.That(game.Enemies.Count, Is.Zero);
                Assert.That(game.SpawnProgress, Is.Zero);
                Assert.That(game.Board.SpawnPointCount, Is.EqualTo(1));
            }
            finally { Object.DestroyImmediate(gameRoot); }
        }
    }
}
