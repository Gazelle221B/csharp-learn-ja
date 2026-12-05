using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    [RequireComponent(typeof(Collider), typeof(Rigidbody))]
    public class KillZone : MonoBehaviour
    {
        [SerializeField, Min(0f)] private float dyingDuration;

        private void OnTriggerEnter(Collider other)
        {
            if (!other.TryGetComponent(out Shape shape)) return;
            if (dyingDuration <= 0f) shape.Die();
            else if (!shape.IsMarkedAsDying)
            {
                shape.AddBehavior<DyingShapeBehavior>().Initialize(shape, dyingDuration);
            }
        }

        private void OnDrawGizmos()
        {
            Gizmos.color = Color.magenta;
            Collider collider = GetComponent<Collider>();
            if (collider is BoxCollider box)
            {
                Gizmos.matrix = Matrix4x4.TRS(
                    transform.position, transform.rotation, transform.lossyScale);
                Gizmos.DrawWireCube(box.center, box.size);
            }
            else if (collider is SphereCollider sphere)
            {
                Vector3 scale = transform.lossyScale;
                float radius = sphere.radius * Mathf.Max(
                    Mathf.Abs(scale.x), Mathf.Abs(scale.y), Mathf.Abs(scale.z));
                Gizmos.matrix = Matrix4x4.identity;
                Gizmos.DrawWireSphere(transform.TransformPoint(sphere.center), radius);
            }
        }
    }
}
