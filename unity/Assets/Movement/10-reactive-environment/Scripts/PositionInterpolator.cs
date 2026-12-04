using UnityEngine;

namespace CSharpLearn.Movement
{
    public class PositionInterpolator : MonoBehaviour
    {
        [SerializeField] Rigidbody body;
        [SerializeField] Vector3 from, to;
        [SerializeField] Transform relativeTo;

        public void Interpolate(float t)
        {
            Vector3 position;
            if (relativeTo != null)
            {
                position = Vector3.LerpUnclamped(
                    relativeTo.TransformPoint(from), relativeTo.TransformPoint(to), t);
            }
            else position = Vector3.LerpUnclamped(from, to, t);
            body.MovePosition(position);
        }
    }
}
