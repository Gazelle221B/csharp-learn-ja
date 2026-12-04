using System;
using System.IO;
using CSharpLearn.ObjectManagement.Lesson06;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson07
{
    public sealed class GameLevel : PersistableObject
    {
        public static GameLevel Current { get; private set; }

        [SerializeField] private SpawnZone spawnZone;
        [SerializeField] private PersistableObject[] persistentObjects;

        public void ConfigureSpawn(Shape shape) => spawnZone.ConfigureSpawn(shape);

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
            for (int i = 0; i < savedCount; i++) list[i].Load(reader);
        }
    }
}
