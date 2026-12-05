using UnityEngine;

namespace CSharpLearn.Prototypes.Runner2
{
    public sealed class Runner : MonoBehaviour
    {
        public float Extents = 0.5f, StartSpeed = 5f, MaxSpeed = 40f;
        public float JumpAcceleration = 100f, Gravity = 40f;
        public FloatRange JumpDuration = new FloatRange(0.1f, 0.2f);
        public AnimationCurve Acceleration = AnimationCurve.EaseInOut(0f, 2f, 1f, 0.2f);
        public MeshRenderer Body;
        public Light Lamp;
        public ParticleSystem Explosion, Trail;
        Vector2 position, velocity;
        SkylineObject current;
        bool transitioning, grounded;
        float jumpRemaining, spinRemaining;
        Vector3 spinRotation;
        public Vector2 Position => position;
        public Vector2 Velocity => velocity;
        public bool Grounded => grounded;
        public bool Alive { get; private set; }
        public float SpeedX { get => velocity.x; set => velocity.x = value; }

        public void StartNewGame(SkylineObject obstacle)
        {
            current = obstacle;
            while (current.MaxX < Extents) current = current.Next;
            position = new Vector2(0f, current.GapY.min + Extents);
            velocity = new Vector2(StartSpeed, 0f);
            transitioning = false;
            grounded = true;
            jumpRemaining = spinRemaining = 0f;
            Alive = true;
            transform.SetPositionAndRotation(position, Quaternion.identity);
            if (Body) Body.enabled = true;
            if (Lamp) Lamp.enabled = true;
            if (Explosion) Explosion.Clear();
            if (Trail) { Trail.Clear(); Trail.Play(); SetEmission(true); }
        }

        public void StartJumping()
        {
            if (!grounded) return;
            jumpRemaining = JumpDuration.max;
            if (spinRemaining <= 0f)
            {
                spinRemaining = 0.75f;
                spinRotation = Vector3.zero;
                spinRotation[Random.Range(0, 3)] = Random.value < 0.5f ? -90f : 90f;
            }
        }

        public void EndJumping() => jumpRemaining += JumpDuration.min - JumpDuration.max;

        public bool Run(float dt)
        {
            if (!Alive) return false;
            if (jumpRemaining > 0f)
            {
                float jumpTime = Mathf.Clamp(dt, 0f, jumpRemaining);
                velocity.y += JumpAcceleration * jumpTime;
                jumpRemaining -= jumpTime;
            }
            else velocity.y -= Gravity * dt;
            if (grounded)
            {
                velocity.x = Mathf.Min(velocity.x + Acceleration.Evaluate(velocity.x / MaxSpeed) * dt, MaxSpeed);
                grounded = false;
            }
            position += velocity * dt;
            if (position.x + Extents < current.MaxX) ConstrainY(current);
            else
            {
                bool inside = position.x - Extents < current.MaxX;
                if (inside) ConstrainY(current);
                if (!transitioning)
                {
                    float x = current.MaxX - Extents;
                    float y = position.y - velocity.y * (position.x - x) / velocity.x;
                    FloatRange opening = current.Next.GapY;
                    float half = Extents - 0.01f;
                    if (y - half < opening.min || y + half > opening.max)
                    {
                        position = new Vector2(x, y);
                        Explode();
                        return false;
                    }
                    transitioning = true;
                }
                ConstrainY(current.Next);
                if (!inside) { current = current.Next; transitioning = false; }
            }
            return true;
        }

        void ConstrainY(SkylineObject obstacle)
        {
            FloatRange opening = obstacle.GapY;
            if (position.y - Extents <= opening.min)
            {
                position.y = opening.min + Extents;
                velocity.y = Mathf.Max(velocity.y, 0f);
                jumpRemaining = 0f;
                grounded = true;
            }
            else if (position.y + Extents >= opening.max)
            {
                position.y = opening.max - Extents;
                velocity.y = Mathf.Min(velocity.y, 0f);
                jumpRemaining = 0f;
            }
            obstacle.Check(this);
        }

        void SetEmission(bool enabled)
        {
            if (!Trail) return;
            var emission = Trail.emission;
            emission.enabled = enabled;
        }

        void Explode()
        {
            Alive = false;
            if (Body) Body.enabled = false;
            if (Lamp) Lamp.enabled = false;
            SetEmission(false);
            transform.localPosition = position;
            if (Explosion) Explosion.Emit(100);
        }

        public void UpdateVisualization(float dt)
        {
            transform.localPosition = position;
            if (spinRemaining > 0f)
            {
                spinRemaining = Mathf.Max(spinRemaining - dt, 0f);
                transform.localRotation = Quaternion.Euler(Vector3.Lerp(spinRotation, Vector3.zero, spinRemaining / 0.75f));
            }
        }
    }
}
