using NUnit.Framework;
using UnityEngine;
using B = CSharpLearn.TowerDefense.Ballistics;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class TowerDefenseBallisticsTests
    {
        GameObject root;
        B.Game game;
        Random.State randomState;

        [SetUp]
        public void SetUp()
        {
            randomState = Random.state;
            root = new GameObject("Ballistics test");
            game = root.AddComponent<B.Game>();
            game.AutomaticUpdate = false;
            game.Configure(7, 7);
            game.SpawnSpeed = 0f;
        }

        [TearDown]
        public void TearDown()
        {
            Object.DestroyImmediate(root);
            Random.state = randomState;
        }

        B.Enemy EnemyAt(Vector3 position)
        {
            B.Enemy enemy = game.SpawnEnemy();
            enemy.Initialize(1f, 1f, 0f);
            enemy.SpawnOn(game.Board[0]);
            enemy.transform.position = position;
            Physics.SyncTransforms();
            return enemy;
        }

        [Test]
        public void TD04_射程三点五高さ一の高い弾道は角度と飛行時間が決まる()
        {
            float speed = B.MortarTower.CalculateLaunchSpeed(3.5f, 1f);
            Assert.That(speed, Is.EqualTo(5.316308f).Within(0.00001f));
            Assert.That(B.MortarTower.TryGetLaunch(Vector3.up, Vector3.right * 3f,
                speed, out Vector3 velocity, out float flightTime), Is.True);
            Assert.That(velocity.x, Is.EqualTo(2.683321f).Within(0.00002f));
            Assert.That(velocity.y, Is.EqualTo(4.589436f).Within(0.00002f));
            Assert.That(velocity.z, Is.Zero);
            Assert.That(Mathf.Atan2(velocity.y, velocity.x) * Mathf.Rad2Deg,
                Is.EqualTo(59.68631f).Within(0.0001f));
            Assert.That(flightTime, Is.EqualTo(1.118018f).Within(0.00001f));
            Assert.That(Vector3.Distance(B.Shell.PositionAt(Vector3.up, velocity, flightTime),
                Vector3.right * 3f), Is.LessThan(0.00001f));
        }

        [Test]
        public void TD04_届かない速さと水平距離ゼロは発射を断る()
        {
            Assert.That(B.MortarTower.TryGetLaunch(Vector3.up, Vector3.right * 3f,
                4f, out Vector3 velocity, out float time), Is.False);
            Assert.That(velocity, Is.EqualTo(Vector3.zero));
            Assert.That(time, Is.Zero);
            Assert.That(B.MortarTower.TryGetLaunch(Vector3.up, Vector3.zero,
                5f, out _, out _), Is.False);
            Assert.That(B.MortarTower.TryGetLaunch(Vector3.up, Vector3.right,
                0f, out _, out _), Is.False);
        }

        [Test]
        public void TD04_弾は発射からの秒数で動き塔を消しても着弾する()
        {
            game.SelectedTowerType = B.TowerType.Mortar;
            Assert.That(game.PerformPrimary(25, true), Is.True);
            var mortar = (B.MortarTower)game.View.GetTower(25);
            Vector3 launchPoint = mortar.Mortar.position;
            Vector3 targetPoint = launchPoint + Vector3.right * 3f;
            targetPoint.y = 0f;
            B.Enemy enemy = EnemyAt(targetPoint);
            Assert.That(B.MortarTower.TryGetLaunch(launchPoint, targetPoint,
                B.MortarTower.CalculateLaunchSpeed(3.5f, 1f), out Vector3 velocity, out float time), Is.True);
            mortar.Launch(enemy.Target);
            var shell = (B.Shell)game.NonEnemies[0];
            Assert.That(shell.LaunchVelocity, Is.EqualTo(velocity));
            Assert.That(game.PerformPrimary(25, true), Is.True);
            Assert.That(game.View.GetTower(25), Is.Null);
            game.NonEnemies.GameUpdate(0.5f);
            Assert.That(shell.transform.position.x - launchPoint.x, Is.EqualTo(1.3416605f).Within(0.00002f));
            Assert.That(shell.transform.position.y, Is.EqualTo(2.068468f).Within(0.00002f));
            Assert.That(shell.Age, Is.EqualTo(0.5f));
            game.NonEnemies.GameUpdate(time - 0.5f - 0.005f);
            Assert.That(shell.Age, Is.LessThan(time));
            Assert.That(enemy.Health, Is.EqualTo(100f));
            game.NonEnemies.GameUpdate(0.01f);
            Assert.That(shell == null, Is.True);
            Assert.That(enemy.Health, Is.EqualTo(85f));
            Assert.That(game.NonEnemies.Count, Is.EqualTo(1));
            Assert.That(game.NonEnemies[0], Is.TypeOf<B.Explosion>());
            Assert.That(game.NonEnemies[0].transform.position, Is.EqualTo(targetPoint));
        }

        [Test]
        public void TD04_爆発は敵の半径を含む境目に一度だけ十五ダメージを渡す()
        {
            B.Enemy inside = EnemyAt(Vector3.right * 1.6249f);
            B.Enemy outside = EnemyAt(Vector3.left * 1.626f);
            B.Explosion explosion = B.Game.SpawnExplosion();
            explosion.Initialize(Vector3.zero, 1.5f, 15f);
            Assert.That(inside.Health, Is.EqualTo(85f));
            Assert.That(outside.Health, Is.EqualTo(100f));
            Assert.That(explosion.GameUpdate(0.25f), Is.True);
            Assert.That(inside.Health, Is.EqualTo(85f));
            Assert.That(explosion.transform.localScale.x, Is.EqualTo(2.775f).Within(0.00001f));
            var properties = new MaterialPropertyBlock();
            explosion.GetComponent<MeshRenderer>().GetPropertyBlock(properties);
            Assert.That(properties.GetColor("_BaseColor").a, Is.EqualTo(0.3f).Within(0.00001f));
            B.Explosion tracer = B.Game.SpawnExplosion();
            tracer.Initialize(inside.Target.Position, 0.1f);
            Assert.That(inside.Health, Is.EqualTo(85f));
        }

        [Test]
        public void TD04_敵がいない間の発射待ちは一発未満で止まりリセットで弾も消す()
        {
            game.SelectedTowerType = B.TowerType.Mortar;
            Assert.That(game.PerformPrimary(9, true), Is.True);
            var mortar = (B.MortarTower)game.View.GetTower(9);
            mortar.GameUpdate(10f);
            Assert.That(mortar.LaunchProgress, Is.EqualTo(0.999f));
            Assert.That(game.NonEnemies.Count, Is.Zero);
            B.Enemy enemy = EnemyAt(mortar.transform.position + Vector3.right);
            mortar.GameUpdate(0.002f);
            Assert.That(game.NonEnemies.Count, Is.EqualTo(1));
            Assert.That(mortar.LaunchProgress, Is.EqualTo(0.001f).Within(0.00001f));
            Assert.That(game.PerformPrimary(9, true), Is.True);
            Assert.That(game.NonEnemies.Count, Is.EqualTo(1));
            Assert.That(game.NonEnemies[0].GameUpdate(0.1f), Is.True);
            game.ResetGame();
            Assert.That(game.NonEnemies.Count, Is.Zero);
            Assert.That(game.Enemies.Count, Is.Zero);
            Assert.That(game.Board[9].ContentType, Is.EqualTo(B.GameTileContentType.Empty));
        }

        [Test]
        public void TD04_異なる塔への交換は道を保ち同じ塔なら取り除く()
        {
            Assert.That(game.Board.ToggleTower(9), Is.True);
            int distance = game.Board[0].Distance;
            game.View.Refresh();
            Assert.That(game.View.GetTower(9), Is.TypeOf<B.LaserTower>());
            Assert.That(game.Board.ToggleTower(9, B.TowerType.Mortar), Is.True);
            game.View.Refresh();
            Assert.That(game.View.GetTower(9), Is.TypeOf<B.MortarTower>());
            Assert.That(game.Board[0].Distance, Is.EqualTo(distance));
            Assert.That(game.Board.ToggleTower(9, B.TowerType.Mortar), Is.True);
            game.View.Refresh();
            Assert.That(game.View.GetTower(9), Is.Null);
            Assert.That(game.Board[9].ContentType, Is.EqualTo(B.GameTileContentType.Empty));
        }
    }
}
