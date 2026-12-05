using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public sealed class Explosion : WarEntity
    {
        [SerializeField, Range(0f, 1f)] float duration = 0.5f;
        [SerializeField] AnimationCurve opacityCurve = new AnimationCurve(
            new Keyframe(0f, 0f, 0f, 0f), new Keyframe(0.5f, 0.3f, 0f, 0f), new Keyframe(1f, 0f, 0f, 0f));
        [SerializeField] AnimationCurve scaleCurve = new AnimationCurve(
            new Keyframe(0f, 0.7f, 0.6f, 0.6f), new Keyframe(1f, 1f, 0f, 0f));
        static readonly int colorProperty = Shader.PropertyToID("_BaseColor");
        MaterialPropertyBlock propertyBlock;
        float age, diameter;
        MeshRenderer meshRenderer;
        public float Age => age;
        public float Duration => duration;

        void Awake() => propertyBlock = new MaterialPropertyBlock();

        public void Initialize(Vector3 position, float blastRadius, float damage = 0f)
        {
            if (damage > 0f)
            {
                TargetPoint.FillBuffer(position, blastRadius);
                for (int i = 0; i < TargetPoint.BufferedCount; i++)
                    TargetPoint.GetBuffered(i).Enemy.ApplyDamage(damage);
            }
            age = 0f;
            diameter = 2f * blastRadius;
            transform.position = position;
            meshRenderer = GetComponent<MeshRenderer>();
            ApplyAppearance();
        }

        void ApplyAppearance()
        {
            float time = duration > 0f ? age / duration : 1f;
            propertyBlock.SetColor(colorProperty, new Color(0f, 0f, 0f, opacityCurve.Evaluate(time)));
            if (meshRenderer) meshRenderer.SetPropertyBlock(propertyBlock);
            transform.localScale = Vector3.one * (diameter * scaleCurve.Evaluate(time));
        }

        public override bool GameUpdate(float deltaTime)
        {
            age += deltaTime;
            if (age >= duration) { Reclaim(); return false; }
            ApplyAppearance();
            return true;
        }
    }
}
