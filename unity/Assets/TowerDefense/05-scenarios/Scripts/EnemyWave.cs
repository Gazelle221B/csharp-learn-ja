using UnityEngine;

namespace CSharpLearn.TowerDefense.Scenarios
{
    [CreateAssetMenu(menuName = "Tower Defense/Scenarios/Enemy Wave")]
    public sealed class EnemyWave : ScriptableObject
    {
        [SerializeField] EnemySpawnSequence[] spawnSequences = { new EnemySpawnSequence() };

        public void Configure(params EnemySpawnSequence[] sequences)
        {
            if (sequences == null || sequences.Length == 0)
                throw new System.ArgumentException("A wave needs at least one sequence.", nameof(sequences));
            spawnSequences = sequences;
        }

        public State Begin(Game game) => new State(this, game);

        [System.Serializable]
        public struct State
        {
            readonly EnemyWave wave;
            readonly Game game;
            int index;
            EnemySpawnSequence.State sequence;
            public int SequenceIndex => index;

            public State(EnemyWave wave, Game game)
            {
                this.wave = wave;
                this.game = game;
                index = 0;
                sequence = wave.spawnSequences[0].Begin(game);
            }

            public float Progress(float deltaTime)
            {
                if (index >= wave.spawnSequences.Length) return deltaTime;
                deltaTime = sequence.Progress(deltaTime);
                while (deltaTime >= 0f)
                {
                    index += 1;
                    if (index >= wave.spawnSequences.Length) return deltaTime;
                    sequence = wave.spawnSequences[index].Begin(game);
                    deltaTime = sequence.Progress(deltaTime);
                }
                return -1f;
            }
        }
    }
}
