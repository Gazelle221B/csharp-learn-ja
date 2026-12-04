using CSharpLearn.ObjectManagement.Lesson06;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson07
{
    [RequireComponent(typeof(MeshRenderer))]
    public class Shape : PersistableObject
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
        public Vector3 AngularVelocity { get; set; }
        public Vector3 Velocity { get; set; }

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

            Material material = meshRenderer.sharedMaterial;
            int colorId = material && material.HasProperty(InstanceColorId) ? InstanceColorId : BaseColorId;
            colorBlock.Clear();
            colorBlock.SetColor(colorId, color);
            meshRenderer.SetPropertyBlock(colorBlock);
        }

        public void GameUpdate() => GameUpdate(Time.deltaTime);

        public void GameUpdate(float deltaTime)
        {
            transform.Rotate(AngularVelocity * deltaTime);
            transform.localPosition += Velocity * deltaTime;
        }

        public override void Save(GameDataWriter writer)
        {
            base.Save(writer);
            writer.Write(color);
            writer.Write(AngularVelocity);
            writer.Write(Velocity);
        }

        public override void Load(GameDataReader reader)
        {
            base.Load(reader);
            SetColor(reader.Version > 0 ? reader.ReadColor() : Color.white);
            AngularVelocity = reader.Version >= 4 ? reader.ReadVector3() : Vector3.zero;
            Velocity = reader.Version >= 4 ? reader.ReadVector3() : Vector3.zero;
        }
    }
}
