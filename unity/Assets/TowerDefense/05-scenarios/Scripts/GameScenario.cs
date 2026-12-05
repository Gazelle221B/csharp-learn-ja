using UnityEngine;

namespace CSharpLearn.TowerDefense.Scenarios
{
    [CreateAssetMenu(menuName = "Tower Defense/Scenarios/Game Scenario")]
    public sealed class GameScenario : ScriptableObject
    {
        [SerializeField] EnemyWave[] waves = {};
        [SerializeField, Range(0, 10)] int cycles = 1;
        [SerializeField, Range(0f, 1f)] float cycleSpeedUp = 0.5f;

        public void Configure(EnemyWave[] waves, int cycles = 1, float cycleSpeedUp = 0.5f)
        {
            if (waves == null || waves.Length == 0)
                throw new System.ArgumentException("A scenario needs at least one wave.", nameof(waves));
            this.waves = waves;
            this.cycles = Mathf.Max(0, cycles);
            this.cycleSpeedUp = Mathf.Clamp01(cycleSpeedUp);
        }

        public State Begin(Game game) => new State(this, game);

        [System.Serializable]
        public struct State
        {
            readonly GameScenario scenario;
            readonly Game game;
            int cycle, index;
            float timeScale;
            EnemyWave.State wave;
            public int Cycle => cycle;
            public int WaveIndex => index;
            public float TimeScale => timeScale;
            public bool IsComplete => scenario.cycles > 0 && cycle >= scenario.cycles;

            public State(GameScenario scenario, Game game)
            {
                this.scenario = scenario;
                this.game = game;
                cycle = index = 0;
                timeScale = 1f;
                wave = scenario.waves[0].Begin(game);
            }

            public bool Progress(float deltaTime)
            {
                if (IsComplete) return false;
                deltaTime = wave.Progress(timeScale * deltaTime);
                while (deltaTime >= 0f)
                {
                    index += 1;
                    if (index >= scenario.waves.Length)
                    {
                        cycle += 1;
                        if (IsComplete) return false;
                        index = 0;
                        timeScale += scenario.cycleSpeedUp;
                    }
                    wave = scenario.waves[index].Begin(game);
                    deltaTime = wave.Progress(deltaTime);
                }
                return true;
            }
        }
    }
}
