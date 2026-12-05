using System;
using System.IO;
using UnityEngine;
using UnityEngine.Serialization;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public sealed partial class GameLevel : PersistableObject
    {
        public static GameLevel Current { get; private set; }

        [SerializeField] private SpawnZone spawnZone;
        [SerializeField, Min(0)] private int populationLimit;
        [FormerlySerializedAs("persistentObjects")]
        [SerializeField] private GameLevelObject[] levelObjects;

        public int PopulationLimit => populationLimit;
        public void SpawnShapes() => spawnZone.SpawnShapes();

        private void OnEnable()
        {
            Current = this;
            if (levelObjects == null) levelObjects = Array.Empty<GameLevelObject>();
        }

        private void OnDestroy()
        {
            if (Current == this) Current = null;
        }

        public void GameUpdate() => GameUpdate(Time.deltaTime);

        public void GameUpdate(float deltaTime)
        {
            for (int i = 0; i < levelObjects.Length; i++) levelObjects[i].GameUpdate(deltaTime);
        }

        public override void Save(GameDataWriter writer)
        {
            GameLevelObject[] list = levelObjects ?? Array.Empty<GameLevelObject>();
            writer.Write(list.Length);
            for (int i = 0; i < list.Length; i++) list[i].Save(writer);
        }

        public override void Load(GameDataReader reader)
        {
            GameLevelObject[] list = levelObjects ?? Array.Empty<GameLevelObject>();
            int count = reader.ReadInt();
            if (count < 0 || count > list.Length)
            {
                throw new InvalidDataException("保存されたレベルの項目数が合いません。");
            }
            for (int i = 0; i < count; i++)
            {
                if (!list[i]) throw new InvalidDataException("保存されたレベルの部品が見つかりません。");
                list[i].Load(reader);
            }
        }
    }
}
