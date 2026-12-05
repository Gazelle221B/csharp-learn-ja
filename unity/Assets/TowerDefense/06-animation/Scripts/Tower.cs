using UnityEngine;
namespace CSharpLearn.TowerDefense.Animation
{
    public enum TowerType { Laser, Mortar }
    public abstract class Tower : MonoBehaviour
    {
        [SerializeField, Range(1.5f, 10.5f)] protected float targetingRange = 1.5f;
        public float TargetingRange => targetingRange;
        public abstract TowerType TowerType { get; }
        public abstract void GameUpdate(float deltaTime);
        protected bool AcquireTarget(out TargetPoint target)
        {
            if (TargetPoint.FillBuffer(transform.position, targetingRange))
            {
                target = TargetPoint.RandomBuffered;
                return true;
            }
            target = null;
            return false;
        }
        protected bool TrackTarget(ref TargetPoint target)
        {
            if (!target || !target.Enemy.IsValidTarget) { target = null; return false; }
            Vector3 difference = transform.position - target.Position;
            float radius = targetingRange + 0.125f * target.Enemy.Scale;
            if (difference.x * difference.x + difference.z * difference.z > radius * radius)
            {
                target = null;
                return false;
            }
            return true;
        }
        void OnDrawGizmosSelected()
        {
            Gizmos.color = Color.yellow;
            Gizmos.DrawWireSphere(transform.position + Vector3.up * 0.01f, targetingRange);
        }
    }
}
