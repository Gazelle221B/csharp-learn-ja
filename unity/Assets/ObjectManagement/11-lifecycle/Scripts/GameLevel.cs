using System;
using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson11
{
    public sealed class GameLevel : PersistableObject
    {
        public static GameLevel Current { get; private set; }

        [SerializeField] private SpawnZone spawnZone;
        [SerializeField, Min(0)] private int populationLimit;

        public int PopulationLimit => populationLimit;
        [SerializeField] private PersistableObject[] persistentObjects;

        public void SpawnShapes() => spawnZone.SpawnShapes();

        private void OnEnable()
        {
            Current = this;
            if (persistentObjects == null) persistentObjects = Array.Empty<PersistableObject>();
        }

        private void OnDestroy()
        {
            if (Current == this) Current = null;
        }

        public override void Save(GameDataWriter writer)
        {
            PersistableObject[] list = persistentObjects ?? Array.Empty<PersistableObject>();
            writer.Write(list.Length);
            for (int i = 0; i < list.Length; i++) list[i].Save(writer);
        }

        public override void Load(GameDataReader reader)
        {
            PersistableObject[] list = persistentObjects ?? Array.Empty<PersistableObject>();
            int savedCount = reader.ReadInt();
            if (savedCount < 0 || savedCount > list.Length)
            {
                throw new InvalidDataException("保存されたレベルの項目数が合いません。");
            }
            for (int i = 0; i < savedCount; i++)
            {
                if (!list[i]) throw new InvalidDataException("保存されたレベルの部品が見つかりません。");
                list[i].Load(reader);
            }
        }
    }
}
