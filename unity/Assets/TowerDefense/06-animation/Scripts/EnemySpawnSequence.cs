using UnityEngine;

namespace CSharpLearn.TowerDefense.Animation
{
    [System.Serializable]
    public sealed class EnemySpawnSequence
    {
        [SerializeField] EnemyFactory factory;
        [SerializeField] EnemyType type = EnemyType.Medium;
        [SerializeField, Range(1, 100)] int amount = 1;
        [SerializeField, Range(0.1f, 10f)] float cooldown = 1f;

        public EnemySpawnSequence() { }

        public EnemySpawnSequence(EnemyFactory factory, EnemyType type, int amount, float cooldown)
        {
            this.factory = factory;
            this.type = type;
            this.amount = Mathf.Max(1, amount);
            this.cooldown = Mathf.Max(0.1f, cooldown);
        }

        public State Begin(Game game) => new State(this, game);

        [System.Serializable]
        public struct State
        {
            readonly EnemySpawnSequence sequence;
            readonly Game game;
            int count;
            float cooldown;
            public int SpawnedCount => count;

            public State(EnemySpawnSequence sequence, Game game)
            {
                this.sequence = sequence;
                this.game = game;
                count = 0;
                cooldown = sequence.cooldown;
            }

            public float Progress(float deltaTime)
            {
                cooldown += deltaTime;
                while (cooldown >= sequence.cooldown)
                {
                    cooldown -= sequence.cooldown;
                    if (count >= sequence.amount) return cooldown;
                    count += 1;
                    game.SpawnEnemy(sequence.factory, sequence.type);
                }
                return -1f;
            }
        }
    }
}
