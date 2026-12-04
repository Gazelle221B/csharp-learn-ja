using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson06
{
    public class CompositeSpawnZone : SpawnZone
    {
        [SerializeField] private SpawnZone[] spawnZones;
        [SerializeField] private bool sequential;

        private int nextSequentialIndex;

        public int NextSequentialIndex => nextSequentialIndex;

        public override Vector3 SpawnPoint
        {
            get
            {
                int index;
                if (sequential)
                {
                    index = nextSequentialIndex++;
                    if (nextSequentialIndex >= spawnZones.Length) nextSequentialIndex = 0;
                }
                else
                {
                    index = Random.Range(0, spawnZones.Length);
                }
                return spawnZones[index].SpawnPoint;
            }
        }

        public override void Save(GameDataWriter writer) => writer.Write(nextSequentialIndex);

        public override void Load(GameDataReader reader)
        {
            int saved = reader.ReadInt();
            if (saved < 0 || saved >= spawnZones.Length) throw new InvalidDataException("順番の番号が不正です。");
            nextSequentialIndex = saved;
        }
    }
}
