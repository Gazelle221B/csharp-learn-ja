using System.Collections.Generic;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public sealed class EnemyCollection
    {
        readonly List<Enemy> enemies = new List<Enemy>();
        public int Count => enemies.Count;
        public Enemy this[int index] => enemies[index];
        public void Add(Enemy enemy) => enemies.Add(enemy);

        public void GameUpdate(float deltaTime)
        {
            for (int i = 0; i < enemies.Count; i++)
            {
                if (enemies[i].GameUpdate(deltaTime)) continue;
                int last = enemies.Count - 1;
                enemies[i] = enemies[last];
                enemies.RemoveAt(last);
                i--;
            }
        }

        public void Clear()
        {
            foreach (Enemy enemy in enemies) enemy.Reclaim();
            enemies.Clear();
        }
    }
}
