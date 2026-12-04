using System;
using System.IO;
using CSharpLearn.ObjectManagement.Lesson06;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson08
{
    public class Shape : PersistableObject
    {
        private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        private static readonly int InstanceColorId = Shader.PropertyToID("_ShapeColor");
        private static MaterialPropertyBlock colorBlock;

        [SerializeField] private MeshRenderer[] meshRenderers;

        private int shapeId = int.MinValue;
        private int materialId;
        private Color[] colors;
        private ShapeFactory originFactory;

        public int ShapeId
        {
            get => shapeId;
            set
            {
                if (shapeId == int.MinValue && value != int.MinValue) shapeId = value;
                else Debug.LogError("ShapeId はあとから変えられません。");
            }
        }

        public int MaterialId => materialId;
        public Vector3 AngularVelocity { get; set; }
        public Vector3 Velocity { get; set; }

        public ShapeFactory OriginFactory
        {
            get => originFactory;
            set
            {
                if (originFactory == null) originFactory = value;
                else Debug.LogError("作り元の工場はあとから変えられません。");
            }
        }

        public int ColorCount
        {
            get
            {
                EnsureColors();
                return colors.Length;
            }
        }

        public Color GetColor(int index)
        {
            EnsureColors();
            return colors[index];
        }

        private void Awake() => EnsureColors();

        public void SetMaterial(Material material, int materialIndex)
        {
            EnsureColors();
            for (int i = 0; i < meshRenderers.Length; i++)
            {
                meshRenderers[i].sharedMaterial = material;
            }
            materialId = materialIndex;
        }

        public void SetColor(Color value)
        {
            EnsureColors();
            for (int i = 0; i < meshRenderers.Length; i++)
            {
                ApplyColor(i, value);
            }
        }

        public void SetColor(Color value, int index)
        {
            EnsureColors();
            ApplyColor(index, value);
        }

        public void Recycle() => OriginFactory.Reclaim(this);

        public void GameUpdate() => GameUpdate(Time.deltaTime);

        public void GameUpdate(float deltaTime)
        {
            transform.Rotate(AngularVelocity * deltaTime);
            transform.localPosition += Velocity * deltaTime;
        }

        public override void Save(GameDataWriter writer)
        {
            EnsureColors();
            base.Save(writer);
            writer.Write(colors.Length);
            for (int i = 0; i < colors.Length; i++) writer.Write(colors[i]);
            writer.Write(AngularVelocity);
            writer.Write(Velocity);
        }

        public override void Load(GameDataReader reader)
        {
            EnsureColors();
            base.Load(reader);
            if (reader.Version >= 5) LoadColors(reader);
            else SetColor(reader.Version > 0 ? reader.ReadColor() : Color.white);
            AngularVelocity = reader.Version >= 4 ? reader.ReadVector3() : Vector3.zero;
            Velocity = reader.Version >= 4 ? reader.ReadVector3() : Vector3.zero;
        }

        private void LoadColors(GameDataReader reader)
        {
            int count = reader.ReadInt();
            if (count < 0) throw new InvalidDataException("保存された色の数が不正です。");
            int max = count <= colors.Length ? count : colors.Length;
            int i = 0;
            for (; i < max; i++) SetColor(reader.ReadColor(), i);
            if (count > colors.Length)
            {
                for (; i < count; i++) reader.ReadColor();
            }
            else if (count < colors.Length)
            {
                for (; i < colors.Length; i++) SetColor(Color.white, i);
            }
        }

        private void ApplyColor(int index, Color value)
        {
            if (colorBlock == null) colorBlock = new MaterialPropertyBlock();
            colors[index] = value;
            MeshRenderer renderer = meshRenderers[index];
            Material material = renderer.sharedMaterial;
            int colorId = material && material.HasProperty(InstanceColorId) ? InstanceColorId : BaseColorId;
            colorBlock.Clear();
            colorBlock.SetColor(colorId, value);
            renderer.SetPropertyBlock(colorBlock);
        }

        private void EnsureColors()
        {
            if (meshRenderers == null) meshRenderers = Array.Empty<MeshRenderer>();
            if (colors == null || colors.Length != meshRenderers.Length)
            {
                colors = new Color[meshRenderers.Length];
            }
        }
    }
}
