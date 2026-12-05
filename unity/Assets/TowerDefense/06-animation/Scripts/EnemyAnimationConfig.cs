using UnityEngine;

namespace CSharpLearn.TowerDefense.Animation
{
    [CreateAssetMenu(menuName = "Tower Defense/Animation/Enemy Animation")]
    public sealed class EnemyAnimationConfig : ScriptableObject
    {
        [SerializeField] AnimationClip move, intro, outro, dying, appear, disappear;
        [SerializeField, Min(0.01f)] float moveAnimationSpeed = 1f;

        public AnimationClip Move => move;
        public AnimationClip Intro => intro;
        public AnimationClip Outro => outro;
        public AnimationClip Dying => dying;
        public AnimationClip Appear => appear;
        public AnimationClip Disappear => disappear;
        public float MoveAnimationSpeed => moveAnimationSpeed;

        public void Configure(AnimationClip movement, AnimationClip introduction,
            AnimationClip departure, AnimationClip death, float movementMultiplier = 1f,
            AnimationClip appearance = null, AnimationClip disappearance = null)
        {
            move = movement;
            intro = introduction;
            outro = departure;
            dying = death;
            moveAnimationSpeed = movementMultiplier;
            appear = appearance;
            disappear = disappearance;
        }
    }
}
