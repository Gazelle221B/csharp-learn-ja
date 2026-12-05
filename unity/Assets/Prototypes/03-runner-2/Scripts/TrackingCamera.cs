using UnityEngine;

namespace CSharpLearn.Prototypes.Runner2
{
    public sealed class TrackingCamera : MonoBehaviour
    {
        public Vector3 Offset = new Vector3(10f, 2f, -40f);
        public AnimationCurve Height = AnimationCurve.EaseInOut(0f, 2f, 7f, 7f);
        public void Track(Vector2 focus)
        {
            Vector3 position = (Vector3)focus + Offset;
            position.y = Height.Evaluate(position.y);
            transform.localPosition = position;
        }
        public FloatRange VisibleX(float z)
        {
            Camera view = GetComponent<Camera>();
            float halfWidth = Mathf.Tan(view.fieldOfView * 0.5f * Mathf.Deg2Rad) *
                view.aspect * (z - transform.localPosition.z);
            return new FloatRange(transform.localPosition.x - halfWidth, transform.localPosition.x + halfWidth);
        }
    }
}
