using UnityEngine;

namespace CSharpLearn.Prototypes.PaddleSquare
{
    public sealed class LivelyCamera : MonoBehaviour
    {
        [SerializeField, Min(0.001f)] float maxDeltaTime = 1f / 60f;
        [SerializeField, Min(0f)] float springStrength = 100f, dampingStrength = 10f;
        [SerializeField, Min(0f)] float jostleStrength = 40f, pushStrength = 1f;
        Vector3 anchorPosition, velocity;

        void Awake() => anchorPosition = transform.localPosition;
        public void JostleY() => velocity.y += jostleStrength;
        public void PushXZ(Vector2 impulse) => velocity += new Vector3(impulse.x, 0f, impulse.y) * pushStrength;
        void LateUpdate() => Simulate(Time.deltaTime);

        public void Simulate(float deltaTime)
        {
            float step = Mathf.Max(0.001f, maxDeltaTime);
            while (deltaTime > step)
            {
                TimeStep(step);
                deltaTime -= step;
            }
            TimeStep(deltaTime);
        }

        void TimeStep(float dt)
        {
            Vector3 displacement = anchorPosition - transform.localPosition;
            Vector3 acceleration = springStrength * displacement - dampingStrength * velocity;
            velocity += acceleration * dt;
            transform.localPosition += velocity * dt;
        }
    }
}
