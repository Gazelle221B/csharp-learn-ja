using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson10
{
    [System.Serializable]
    public struct ShapeInstance
    {
        [SerializeField] private Shape shape;
        [SerializeField] private int instanceIdOrSaveIndex;
        public Shape Shape => shape;
        public bool IsValid => shape && shape.InstanceId == instanceIdOrSaveIndex;
        public ShapeInstance(Shape shape)
        {
            this.shape = shape;
            instanceIdOrSaveIndex = shape ? shape.InstanceId : -1;
        }
        public ShapeInstance(int saveIndex)
        {
            if (saveIndex < -1) throw new System.IO.InvalidDataException("保存された形の番号が不正です。");
            shape = null;
            instanceIdOrSaveIndex = saveIndex;
        }
        public void Resolve() => Resolve(Game.Instance.Shapes);
        public void Resolve(System.Collections.Generic.IReadOnlyList<Shape> shapes)
        {
            if (shape || instanceIdOrSaveIndex == -1) return;
            if (instanceIdOrSaveIndex < 0 || instanceIdOrSaveIndex >= shapes.Count || !shapes[instanceIdOrSaveIndex])
                throw new System.IO.InvalidDataException("保存された親の形が見つかりません。");
            shape = shapes[instanceIdOrSaveIndex];
            instanceIdOrSaveIndex = shape.InstanceId;
        }
    }
    public static class ShapeInstanceData
    {
        public static void Write(this GameDataWriter writer, ShapeInstance value) => writer.Write(value.IsValid ? value.Shape.SaveIndex : -1);
        public static ShapeInstance ReadShapeInstance(this GameDataReader reader) => new ShapeInstance(reader.ReadInt());
    }
}
