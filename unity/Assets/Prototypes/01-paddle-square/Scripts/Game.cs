using TMPro;
using UnityEngine;

namespace CSharpLearn.Prototypes.PaddleSquare
{
    public sealed class Game : MonoBehaviour
    {
        [SerializeField] Ball ball;
        [SerializeField] Paddle bottomPaddle, topPaddle;
        [SerializeField] LivelyCamera livelyCamera;
        [SerializeField] TextMeshPro countdownText;
        [SerializeField] Vector2 arenaExtents = new Vector2(10f, 10f);
        [SerializeField, Min(2)] int pointsToWin = 3;
        [SerializeField, Min(1f)] float newGameDelay = 3f;
        float countdownUntilNewGame;

        public Ball Ball => ball;
        public Paddle Bottom => bottomPaddle;
        public Paddle Top => topPaddle;
        public bool Playing => countdownUntilNewGame <= 0f;
        public float Countdown => countdownUntilNewGame;

        void Awake()
        {
            if (!ball) BuildScene();
            countdownUntilNewGame = newGameDelay;
            ball.EndGame();
            countdownText.text = "GET READY";
            countdownText.gameObject.SetActive(true);
        }

        public void BuildScene() => PrototypeScene.Build(this);

        public void Connect(Ball movingBall, Paddle bottom, Paddle top, LivelyCamera camera, TextMeshPro text)
        {
            ball = movingBall;
            bottomPaddle = bottom;
            topPaddle = top;
            livelyCamera = camera;
            countdownText = text;
        }

        void Update() => Tick(Time.deltaTime, GameInput.Horizontal);

        public void Tick(float deltaTime, float horizontal)
        {
            bottomPaddle.Move(ball.Position.x, arenaExtents.x, horizontal, deltaTime);
            topPaddle.Move(ball.Position.x, arenaExtents.x, 0f, deltaTime);
            if (!Playing)
            {
                countdownUntilNewGame -= deltaTime;
                if (Playing)
                {
                    StartNewGame();
                    return;
                }
                int seconds = Mathf.CeilToInt(countdownUntilNewGame);
                if (seconds < newGameDelay) countdownText.text = seconds.ToString();
                return;
            }
            ball.Move(deltaTime);
            float boundary = arenaExtents.y - ball.Extents;
            if (ball.Position.y < -boundary) BounceY(-boundary, bottomPaddle, topPaddle);
            else if (ball.Position.y > boundary) BounceY(boundary, topPaddle, bottomPaddle);
            BounceXIfNeeded(ball.Position.x);
            ball.UpdateVisualization();
        }

        public void StartNewGame()
        {
            countdownUntilNewGame = 0f;
            countdownText.gameObject.SetActive(false);
            ball.StartNewGame();
            bottomPaddle.StartNewGame();
            topPaddle.StartNewGame();
        }

        void BounceY(float boundary, Paddle defender, Paddle attacker)
        {
            float elapsed = (ball.Position.y - boundary) / ball.Velocity.y;
            float bounceX = ball.Position.x - ball.Velocity.x * elapsed;
            BounceXIfNeeded(bounceX);
            bounceX = ball.Position.x - ball.Velocity.x * elapsed;
            livelyCamera.PushXZ(ball.Velocity);
            ball.BounceY(boundary);
            if (defender.HitBall(bounceX, ball.Extents, out float factor))
                ball.SetXPositionAndSpeed(bounceX, factor, elapsed);
            else
            {
                livelyCamera.JostleY();
                if (attacker.ScorePoint(pointsToWin)) EndGame();
            }
        }

        void BounceXIfNeeded(float x)
        {
            float boundary = arenaExtents.x - ball.Extents;
            if (x < -boundary)
            {
                livelyCamera.PushXZ(ball.Velocity);
                ball.BounceX(-boundary);
            }
            else if (x > boundary)
            {
                livelyCamera.PushXZ(ball.Velocity);
                ball.BounceX(boundary);
            }
        }

        void EndGame()
        {
            countdownUntilNewGame = newGameDelay;
            countdownText.text = "GAME OVER";
            countdownText.gameObject.SetActive(true);
            ball.EndGame();
        }
    }
}
