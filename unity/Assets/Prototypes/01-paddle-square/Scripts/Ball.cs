using UnityEngine;

namespace CSharpLearn.Prototypes.PaddleSquare
{
    public sealed class Ball : MonoBehaviour
    {
        [SerializeField, Min(0f)] float maxXSpeed = 20f, maxStartXSpeed = 2f;
        [SerializeField, Min(0f)] float constantYSpeed = 10f, extents = 0.5f;
        [SerializeField] ParticleSystem bounceParticles, startParticles, trailParticles;
        Vector2 position, velocity;

        public Vector2 Position => position;
        public Vector2 Velocity => velocity;
        public float Extents => extents;

        public void ConfigureEffects(ParticleSystem bounce, ParticleSystem start, ParticleSystem trail)
        {
            bounceParticles = bounce;
            startParticles = start;
            trailParticles = trail;
        }

        public void StartNewGame()
        {
            position = Vector2.zero;
            velocity = new Vector2(Random.Range(-maxStartXSpeed, maxStartXSpeed), -constantYSpeed);
            UpdateVisualization();
            gameObject.SetActive(true);
            if (startParticles) startParticles.Emit(100);
            SetTrailEmission(true);
            if (trailParticles) trailParticles.Play();
        }

        public void EndGame()
        {
            position.x = 0f;
            gameObject.SetActive(false);
            SetTrailEmission(false);
        }

        public void Move(float deltaTime) => position += velocity * deltaTime;

        public void SetXPositionAndSpeed(float start, float factor, float deltaTime)
        {
            velocity.x = maxXSpeed * factor;
            position.x = start + velocity.x * deltaTime;
        }

        public void BounceX(float boundary)
        {
            float elapsed = (position.x - boundary) / velocity.x;
            position.x = 2f * boundary - position.x;
            velocity.x = -velocity.x;
            EmitBounce(boundary, position.y - velocity.y * elapsed, boundary < 0f ? 90f : 270f);
        }

        public void BounceY(float boundary)
        {
            float elapsed = (position.y - boundary) / velocity.y;
            position.y = 2f * boundary - position.y;
            velocity.y = -velocity.y;
            EmitBounce(position.x - velocity.x * elapsed, boundary, boundary < 0f ? 0f : 180f);
        }

        void EmitBounce(float x, float z, float rotation)
        {
            if (!bounceParticles) return;
            ParticleSystem.ShapeModule shape = bounceParticles.shape;
            shape.position = new Vector3(x, 0f, z);
            shape.rotation = new Vector3(0f, rotation, 0f);
            bounceParticles.Emit(20);
        }

        void SetTrailEmission(bool active)
        {
            if (!trailParticles) return;
            ParticleSystem.EmissionModule emission = trailParticles.emission;
            emission.enabled = active;
        }

        public void UpdateVisualization()
        {
            transform.localPosition = new Vector3(position.x, 0f, position.y);
            if (trailParticles) trailParticles.transform.localPosition = transform.localPosition;
        }
    }
}
