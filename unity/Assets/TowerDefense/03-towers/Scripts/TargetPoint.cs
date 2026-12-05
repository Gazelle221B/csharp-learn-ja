using UnityEngine;

namespace CSharpLearn.TowerDefense.Towers
{
    [RequireComponent(typeof(SphereCollider))]
    public sealed class TargetPoint : MonoBehaviour
    {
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
