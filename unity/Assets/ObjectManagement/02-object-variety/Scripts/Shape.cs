using CSharpLearn.ObjectManagement.Lesson01;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson02
{
    [RequireComponent(typeof(MeshRenderer))]
    public sealed class Shape : PersistableObject
    {
        private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        private static readonly int InstanceColorId = Shader.PropertyToID("_ShapeColor");
        private static MaterialPropertyBlock colorBlock;

        [SerializeField] private int shapeId;
        [SerializeField] private int materialId;
        [SerializeField] private Color color = Color.white;
        [SerializeField] private ShapeFactory originFactory;
        private MeshRenderer meshRenderer;

        public int ShapeId => shapeId;
        public int MaterialId => materialId;
        public Color Color => color;
        public ShapeFactory OriginFactory => originFactory;

        public void SetMaterial(ShapeFactory factory, int shape, Material material, int materialIndex)
        {
            originFactory = factory;
            shapeId = shape;
            materialId = materialIndex;
            if (!meshRenderer) meshRenderer = GetComponent<MeshRenderer>();
            meshRenderer.sharedMaterial = material;
        }

        public void SetColor(Color value)
        {
            color = value;
            if (!meshRenderer) meshRenderer = GetComponent<MeshRenderer>();
            if (colorBlock == null) colorBlock = new MaterialPropertyBlock();

            // インスタンス化のため、使うシェーダーの色だけを渡します。
            Material material = meshRenderer.sharedMaterial;
            int colorId = material && material.HasProperty(InstanceColorId) ? InstanceColorId : BaseColorId;
            colorBlock.Clear();
            colorBlock.SetColor(colorId, color);
            meshRenderer.SetPropertyBlock(colorBlock);
        }

        public override void Save(GameDataWriter writer)
        {
            base.Save(writer);
            writer.Write(color.r);
            writer.Write(color.g);
            writer.Write(color.b);
            writer.Write(color.a);
        }
    }
}
