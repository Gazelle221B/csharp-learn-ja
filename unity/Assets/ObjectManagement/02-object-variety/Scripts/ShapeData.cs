using System.IO;
using CSharpLearn.ObjectManagement.Lesson01;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson02
{
    public readonly struct ShapeData
    {
        public const int ByteSize = 2 * sizeof(int) + TransformData.ByteSize + 4 * sizeof(float);

        private readonly int shapeId;
        private readonly int materialId;
        private readonly TransformData transformData;
        private readonly Color color;

        private ShapeData(int shapeId, int materialId, TransformData transformData, Color color)
        {
            this.shapeId = shapeId;
            this.materialId = materialId;
            this.transformData = transformData;
            this.color = color;
        }

        public static ShapeData Read(GameDataReader reader, int version, ShapeFactory factory)
        {
            int shapeId = version == 0 ? 0 : reader.ReadInt();
            int materialId = version == 0 ? 0 : reader.ReadInt();
            if (!factory.HasVariant(shapeId, materialId))
            {
                throw new InvalidDataException("保存された形または材質が見つかりません。");
            }

            TransformData transformData = TransformData.Read(reader);
            Color color = version == 0 ? Color.white : new Color(
                reader.ReadFloat(), reader.ReadFloat(), reader.ReadFloat(), reader.ReadFloat()
            );
            return new ShapeData(shapeId, materialId, transformData, color);
        }

        public Shape Create(ShapeFactory factory)
        {
            Shape shape = factory.Get(shapeId, materialId);
            transformData.ApplyTo(shape.transform);
            shape.SetColor(color);
            return shape;
        }
    }
}
