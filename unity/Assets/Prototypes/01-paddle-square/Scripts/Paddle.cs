using TMPro;
using UnityEngine;

namespace CSharpLearn.Prototypes.PaddleSquare
{
    public sealed class Paddle : MonoBehaviour
    {
        [SerializeField] bool isAI;
        [SerializeField, Min(0f)] float minExtents = 1f, maxExtents = 4f, speed = 10f;
        [SerializeField, Min(0f)] float maxTargetingBias = 0.75f;
        [SerializeField] TextMeshPro scoreText;
        [SerializeField] MeshRenderer goalRenderer;
        [SerializeField, ColorUsage(true, true)] Color goalColor = Color.green * 8f;
        float extents = 4f, targetingBias, hitTime = -1000f, goalTime = -1000f;
        int score;
        MaterialPropertyBlock properties;
        MeshRenderer paddleRenderer;

        public int Score => score;
        public float Extents => extents;

        public void Configure(bool ai, float minimum, float movementSpeed, TextMeshPro text,
            MeshRenderer goal, Color color)
        {
            isAI = ai;
            minExtents = minimum;
            speed = movementSpeed;
            scoreText = text;
            goalRenderer = goal;
            goalColor = color;
            paddleRenderer = GetComponent<MeshRenderer>();
            properties = new MaterialPropertyBlock();
            SetScore(0);
        }

        public void StartNewGame()
        {
            SetScore(0);
            ChangeTargetingBias();
        }

        public void Move(float target, float arenaExtents, float input, float deltaTime)
        {
            Vector3 p = transform.localPosition;
            p.x = isAI ? Mathf.MoveTowards(p.x, target + targetingBias * extents, speed * deltaTime)
                : p.x + speed * input * deltaTime;
            float limit = arenaExtents - extents;
            p.x = Mathf.Clamp(p.x, -limit, limit);
            transform.localPosition = p;
        }

        public bool HitBall(float ballX, float ballExtents, out float factor)
        {
            ChangeTargetingBias();
            factor = (ballX - transform.localPosition.x) / (extents + ballExtents);
            bool hit = -1f <= factor && factor <= 1f;
            if (hit) hitTime = Time.time;
            return hit;
        }

        public bool ScorePoint(int pointsToWin)
        {
            SetScore(score + 1, pointsToWin);
            goalTime = Time.time;
            return score >= pointsToWin;
        }

        void SetScore(int newScore, float pointsToWin = 1000f)
        {
            score = newScore;
            extents = Mathf.Lerp(maxExtents, minExtents, newScore / (pointsToWin - 1f));
            Vector3 scale = transform.localScale;
            scale.x = 2f * extents;
            transform.localScale = scale;
            if (!scoreText) return;
            scoreText.text = score.ToString();
            if (scoreText.fontSharedMaterial)
                scoreText.fontMaterial.SetColor("_FaceColor", goalColor * (newScore / pointsToWin));
        }

        void ChangeTargetingBias() => targetingBias = Random.Range(-maxTargetingBias, maxTargetingBias);

        void LateUpdate()
        {
            if (properties == null) return;
            SetGlow(paddleRenderer, Color.white * 8f * Mathf.Clamp01(1f - (Time.time - hitTime)));
            SetGlow(goalRenderer, goalColor * Mathf.Clamp01(1f - (Time.time - goalTime)));
        }

        void SetGlow(MeshRenderer target, Color color)
        {
            if (!target) return;
            target.GetPropertyBlock(properties);
            properties.SetColor("_EmissionColor", color);
            target.SetPropertyBlock(properties);
        }
    }
}
