using System.IO;
using CSharpLearn.ObjectManagement.Lesson06;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson08
{
    public class CompositeSpawnZone : SpawnZone
    {
        [SerializeField] private SpawnZone[] spawnZones;
        [SerializeField] private bool sequential;
        [SerializeField] private bool overrideConfig;

        private int nextSequentialIndex;

        public int NextSequentialIndex => nextSequentialIndex;

        public override Vector3 SpawnPoint => spawnZones[NextIndex()].SpawnPoint;

        public override Shape SpawnShape()
        {
            if (overrideConfig) return base.SpawnShape();
            return spawnZones[NextIndex()].SpawnShape();
        }

        public override void Save(GameDataWriter writer) => writer.Write(nextSequentialIndex);

        public override void Load(GameDataReader reader)
        {
            int saved = reader.ReadInt();
            if (saved < 0 || saved >= spawnZones.Length) throw new InvalidDataException("順番の番号が不正です。");
            nextSequentialIndex = saved;
        }

        private int NextIndex()
        {
            if (sequential)
            {
                int index = nextSequentialIndex++;
                if (nextSequentialIndex >= spawnZones.Length) nextSequentialIndex = 0;
                return index;
            }
            return Random.Range(0, spawnZones.Length);
        }
    }
}
