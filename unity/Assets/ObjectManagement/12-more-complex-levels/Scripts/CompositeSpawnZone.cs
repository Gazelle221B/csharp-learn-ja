using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public class CompositeSpawnZone : SpawnZone
    {
        [SerializeField] private SpawnZone[] spawnZones;
        [SerializeField] private bool sequential;
        [SerializeField] private bool overrideConfig;

        private int nextSequentialIndex;

        public int NextSequentialIndex => nextSequentialIndex;

        public override Vector3 SpawnPoint => spawnZones[NextIndex()].SpawnPoint;

        public override void SpawnShapes()
        {
            if (overrideConfig) base.SpawnShapes();
            else spawnZones[NextIndex()].SpawnShapes();
        }

        public override void Save(GameDataWriter writer)
        {
            writer.Write(spawnProgress);
            writer.Write(nextSequentialIndex);
        }

        public override void Load(GameDataReader reader)
        {
            LoadSpawnProgress(reader);
            int saved = reader.ReadInt();
            if (spawnZones == null || saved < 0 || saved >= spawnZones.Length || !spawnZones[saved])
            {
                throw new InvalidDataException("順番の番号が不正です。");
            }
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
