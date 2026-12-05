using System;
using System.IO;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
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
        [SerializeField] private List<ShapeBehavior> behaviorList = new List<ShapeBehavior>();
        public IReadOnlyList<ShapeBehavior> Behaviors => behaviorList;
        public float Age { get; private set; }
        public int InstanceId { get; private set; }
        public bool IsMarkedAsDying => Game.Instance && Game.Instance.IsMarkedAsDying(this);
        public void Die() => Game.Instance.Kill(this);
        public void MarkAsDying() => Game.Instance.MarkAsDying(this);
        public int SaveIndex { get; set; }
        public T AddBehavior<T>() where T : ShapeBehavior, new()
        {
            T behavior = ShapeBehaviorPool<T>.Get();
            behaviorList.Add(behavior);
            return behavior;
        }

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

        public void Recycle()
        {
            Age = 0f;
            InstanceId += 1;
            ClearBehaviors();
            OriginFactory.Reclaim(this);
        }
        public void ResolveShapeInstances()
        {
            for (int i = 0; i < behaviorList.Count; i++)
            {
                ShapeBehavior behavior = behaviorList[i];
                behavior.ResolveShapeInstances();
                if (behavior is SatelliteShapeBehavior satellite && satellite.FocalShape.Shape == this)
                {
                    throw new InvalidDataException("衛星は自分自身を親にできません。");
                }
            }
        }

        private void ClearBehaviors()
        {
            for (int i = 0; i < behaviorList.Count; i++) behaviorList[i].Recycle();
            behaviorList.Clear();
        }

        public void GameUpdate() => GameUpdate(Time.deltaTime);

        public void GameUpdate(float deltaTime)
        {
            Age += deltaTime;
            for (int i = 0; i < behaviorList.Count; i++)
            {
                if (!behaviorList[i].GameUpdate(this, deltaTime))
                {
                    behaviorList[i].Recycle();
                    behaviorList.RemoveAt(i--);
                }
            }
        }

        public override void Save(GameDataWriter writer)
        {
            EnsureColors();
            base.Save(writer);
            writer.Write(colors.Length);
            for (int i = 0; i < colors.Length; i++) writer.Write(colors[i]);
            writer.Write(Age);
            writer.Write(behaviorList.Count);
            for (int i = 0; i < behaviorList.Count; i++)
            {
                writer.Write((int)behaviorList[i].BehaviorType);
                behaviorList[i].Save(writer);
            }
            writer.Write(gameObject.layer);
        }

        public override void Load(GameDataReader reader)
        {
            EnsureColors();
            base.Load(reader);
            if (reader.Version >= 5) LoadColors(reader);
            else SetColor(reader.Version > 0 ? reader.ReadColor() : Color.white);
            ClearBehaviors();
            Age = 0f;
            if (reader.Version >= 6)
            {
                Age = reader.ReadFloat();
                if (Age < 0f) throw new InvalidDataException("保存された年齢が不正です。");
                int count = reader.ReadInt();
                if (count < 0) throw new InvalidDataException("保存された振る舞いの数が不正です。");
                for (int i = 0; i < count; i++)
                {
                    ShapeBehavior behavior = ((ShapeBehaviorType)reader.ReadInt()).GetInstance();
                    behaviorList.Add(behavior);
                    behavior.Load(reader);
                }
            }
            else if (reader.Version >= 4)
            {
                AddBehavior<RotationShapeBehavior>().AngularVelocity = reader.ReadVector3();
                AddBehavior<MovementShapeBehavior>().Velocity = reader.ReadVector3();
            }
            if (reader.Version >= 7)
            {
                int layer = reader.ReadInt();
                if (layer < 0 || layer > 31)
                {
                    throw new InvalidDataException("保存されたレイヤーの番号が不正です。");
                }
                gameObject.layer = layer;
            }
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
