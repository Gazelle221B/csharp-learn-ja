using NUnit.Framework;
using UnityEngine;
using T = CSharpLearn.TowerDefense.Towers;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class TowerDefenseTowersTests
    {
        GameObject root, enemyRoot;
        T.Tower tower;
        T.Enemy enemy;
        Random.State randomState;

        [SetUp]
        public void SetUp()
        {
            randomState = Random.state;
            root = new GameObject("Tower test");
            tower = root.AddComponent<T.Tower>();
            tower.Configure(2.5f, 20f);
            enemyRoot = new GameObject("Target enemy");
            enemy = enemyRoot.AddComponent<T.Enemy>();
            enemy.Initialize(1f, 1f, 0f);
            enemy.SpawnOn(new T.GameBoard(5, 3)[0]);
            enemyRoot.transform.position = Vector3.right * 2f;
            Physics.SyncTransforms();
        }

        [TearDown]
        public void TearDown()
        {
            Object.DestroyImmediate(root);
            Object.DestroyImmediate(enemyRoot);
            Random.state = randomState;
        }

        [Test]
        public void TD03_壁を塔へ直接置換して距離を保ち道を塞ぐ塔は戻す()
        {
            var board = new T.GameBoard(3, 3);
            Assert.That(board.ToggleWall(1), Is.True);
            int distance = board[0].Distance;
            Assert.That(board.ToggleTower(1), Is.True);
            Assert.That(board[1].ContentType, Is.EqualTo(T.GameTileContentType.Tower));
            Assert.That(board[0].Distance, Is.EqualTo(distance));
            Assert.That(board[1].HasPath, Is.True);
            Assert.That(board.ToggleTower(3), Is.False);
            Assert.That(board[3].ContentType, Is.EqualTo(T.GameTileContentType.Empty));
            Assert.That(board[0].Distance, Is.EqualTo(distance));
        }

        [Test]
        public void TD03_球の半径を含む射程の境は追跡し千分の一外は外す()
        {
            Assert.That(tower.AcquireTarget(), Is.True);
            enemyRoot.transform.position = new Vector3(2.625f, 1.5f, 0f);
            Assert.That(tower.TrackTarget(), Is.True);
            enemyRoot.transform.position = new Vector3(2.626f, 1.5f, 0f);
            Assert.That(tower.TrackTarget(), Is.False);
            Assert.That(tower.Target, Is.Null);
        }

        [Test]
        public void TD03_物理位置を同期してから範囲を調べ高さと敵の大きさを扱う()
        {
            enemy.Initialize(0.5f, 1f, 0f);
            enemyRoot.transform.position = new Vector3(2.55f, 1.5f, 0f);
            Physics.SyncTransforms();
            Assert.That(tower.AcquireTarget(), Is.True);
            Assert.That(tower.Target.Enemy, Is.SameAs(enemy));
            Assert.That(enemy.Health, Is.EqualTo(50f));
            Assert.That(enemy.Target.GetComponent<SphereCollider>().radius, Is.EqualTo(0.25f));
            enemyRoot.transform.position = new Vector3(2.5635f, 1.5f, 0f);
            Assert.That(tower.TrackTarget(), Is.False);
            Physics.SyncTransforms();
            Assert.That(tower.AcquireTarget(), Is.False);
        }

        [Test]
        public void TD03_一秒二十の攻撃は四分の一秒で五減らしレーザーの中点を合わせる()
        {
            tower.GameUpdate(0.25f);
            Assert.That(enemy.Health, Is.EqualTo(95f).Within(0.00001f));
            Assert.That(tower.Target, Is.SameAs(enemy.Target));
            float distance = Vector3.Distance(tower.Turret.position, enemy.Target.Position);
            Assert.That(tower.Laser.localScale.z, Is.EqualTo(distance).Within(0.00001f));
            Assert.That(Vector3.Distance(tower.Laser.position, (tower.Turret.position + enemy.Target.Position) * 0.5f), Is.LessThan(0.00001f));
            enemy.Reclaim();
            Physics.SyncTransforms();
            tower.GameUpdate(0f);
            Assert.That(tower.Laser.localScale, Is.EqualTo(Vector3.zero));
        }

        [Test]
        public void TD03_体力が尽きても全塔の射撃終了後の敵更新まで残る()
        {
            tower.GameUpdate(5f);
            Assert.That(enemy.Health, Is.Zero.Within(0.00001f));
            Assert.That(enemy.IsAlive, Is.True);
            Assert.That(tower.TrackTarget(), Is.True);
            Assert.That(enemy.GameUpdate(0f), Is.False);
            Assert.That(enemy.IsAlive, Is.False);
            Assert.That(tower.TrackTarget(), Is.False);
        }

        [Test]
        public void TD03_狙いを保ち別の敵が来ても切り替えない()
        {
            Assert.That(tower.AcquireTarget(), Is.True);
            var otherRoot = new GameObject("Other enemy");
            try
            {
                var other = otherRoot.AddComponent<T.Enemy>();
                other.Initialize(1f, 1f, 0f);
                other.SpawnOn(new T.GameBoard(5, 3)[0]);
                otherRoot.transform.position = Vector3.left;
                Physics.SyncTransforms();
                tower.GameUpdate(0.25f);
                Assert.That(tower.Target.Enemy, Is.SameAs(enemy));
                Assert.That(enemy.Health, Is.EqualTo(95f));
                Assert.That(other.Health, Is.EqualTo(100f));
            }
            finally { Object.DestroyImmediate(otherRoot); }
        }
    }
}
