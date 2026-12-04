using System.Collections.Generic;
using CSharpLearn.ObjectManagement.Lesson01;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson02
{
    public class Game : MonoBehaviour
    {
        [SerializeField] protected ShapeFactory shapeFactory;
        [SerializeField] protected PersistentStorage storage;

        [SerializeField, HideInInspector] protected List<Shape> shapes = new List<Shape>();
        public IReadOnlyList<Shape> Shapes => shapes;

        protected virtual void Update() => HandleInput();

        protected bool HandleInput()
        {
            if (ObjectInput.CreatePressed) CreateShape();
            else if (ObjectInput.ResetPressed) BeginNewGame();
            else if (ObjectInput.SavePressed) SaveGame();
            else if (ObjectInput.LoadPressed) LoadGame();
            else return false;
            return true;
        }

        public virtual Shape CreateShape()
        {
            Shape shape = shapeFactory.GetRandom();
            shape.RandomizeTransform();
            shape.SetColor(Random.ColorHSV(
                hueMin: 0f, hueMax: 1f, saturationMin: 0.5f, saturationMax: 1f,
                valueMin: 0.25f, valueMax: 1f, alphaMin: 1f, alphaMax: 1f
            ));
            shapes.Add(shape);
            return shape;
        }

        public void BeginNewGame()
        {
            foreach (Shape shape in shapes) shape.OriginFactory.Reclaim(shape);
            shapes.Clear();
        }

        public virtual void SaveGame()
        {
            storage.Save(1, writer =>
            {
                writer.Write(shapes.Count);
                WriteShapes(writer);
            });
        }

        public virtual bool LoadGame()
        {
            ShapeData[] saved = null;
            bool loaded = storage.TryLoad(1, (reader, version, count) =>
            {
                saved = ReadShapes(reader, version, count);
            });
            if (!loaded) return false;

            BeginNewGame();
            RestoreShapes(saved);
            return true;
        }

        protected void WriteShapes(GameDataWriter writer)
        {
            foreach (Shape shape in shapes)
            {
                writer.Write(shape.ShapeId);
                writer.Write(shape.MaterialId);
                shape.Save(writer);
            }
        }

        protected ShapeData[] ReadShapes(GameDataReader reader, int version, int count)
        {
            reader.RequireRecords(count, version == 0 ? TransformData.ByteSize : ShapeData.ByteSize);
            var saved = new ShapeData[count];
            for (int i = 0; i < count; i++) saved[i] = ShapeData.Read(reader, version, shapeFactory);
            return saved;
        }

        protected void RestoreShapes(ShapeData[] saved)
        {
            foreach (ShapeData data in saved) shapes.Add(data.Create(shapeFactory));
        }
    }
}
