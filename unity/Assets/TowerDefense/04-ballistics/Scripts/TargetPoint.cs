using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    [RequireComponent(typeof(SphereCollider))]
    public sealed class TargetPoint : MonoBehaviour
    {
        static readonly Collider[] buffer = new Collider[100];
        public static int BufferedCount { get; private set; }
        public static TargetPoint RandomBuffered => GetBuffered(Random.Range(0, BufferedCount));
        public static bool FillBuffer(Vector3 position, float range)
        {
            BufferedCount = Physics.OverlapCapsuleNonAlloc(position, position + Vector3.up * 3f,
                range, buffer, 1 << 9, QueryTriggerInteraction.Collide);
            return BufferedCount > 0;
        }
        public static TargetPoint GetBuffered(int index) => buffer[index].GetComponent<TargetPoint>();
        public Enemy Enemy { get; private set; }
        public Vector3 Position => transform.position;

        public void Configure(Enemy enemy)
        {
            Enemy = enemy;
            Debug.Assert(gameObject.layer == 9, "Target points use enemy layer 9.");
            Debug.Assert(GetComponent<SphereCollider>() != null, "A target needs a sphere collider.");
        }
    }
}
