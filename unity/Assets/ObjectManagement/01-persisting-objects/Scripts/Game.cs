using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson01
{
    public sealed class Game : MonoBehaviour
    {
        [SerializeField] private PersistableObject prefab;
        [SerializeField] private PersistentStorage storage;

        private readonly List<PersistableObject> shapes = new List<PersistableObject>();
        public IReadOnlyList<PersistableObject> Shapes => shapes;

        private void Update()
        {
            if (ObjectInput.CreatePressed) CreateShape();
            else if (ObjectInput.ResetPressed) BeginNewGame();
            else if (ObjectInput.SavePressed) SaveGame();
            else if (ObjectInput.LoadPressed) LoadGame();
        }

        public PersistableObject CreateShape()
        {
            PersistableObject shape = Instantiate(prefab);
            shape.RandomizeTransform();
            shapes.Add(shape);
            return shape;
        }

        public void BeginNewGame()
        {
            foreach (PersistableObject shape in shapes) Destroy(shape.gameObject);
            shapes.Clear();
        }

        public void SaveGame()
        {
            storage.Save(writer =>
            {
                writer.Write(shapes.Count);
                foreach (PersistableObject shape in shapes) shape.Save(writer);
            });
        }

        public bool LoadGame()
        {
            TransformData[] saved = null;
            bool loaded = storage.TryLoad(reader =>
            {
                int count = reader.ReadInt();
                reader.RequireRecords(count, TransformData.ByteSize);
                saved = new TransformData[count];
                for (int i = 0; i < count; i++) saved[i] = TransformData.Read(reader);
            });
            if (!loaded) return false;

            BeginNewGame();
            foreach (TransformData data in saved)
            {
                PersistableObject shape = Instantiate(prefab);
                data.ApplyTo(shape.transform);
                shapes.Add(shape);
            }
            return true;
        }
    }
}
