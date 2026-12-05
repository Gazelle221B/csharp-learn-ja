using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearn.Prototypes.BouncyBallShooter
{
    public sealed class Game : MonoBehaviour
    {
        public bool ReadInput = true;
        public uint Seed = 123;
        public Area2D Area { get; private set; }
        public Camera Eye { get; private set; }
        public NativeList<BallState> Balls { get; private set; }
        public NativeList<BulletState> Bullets { get; private set; }
        public int Health => health.IsCreated ? health.Value : 0;
        public int Score => score.IsCreated ? score.Value : 0;
        public int DisplayScore { get; private set; }
        public bool IsPlaying { get; private set; }
        public bool HasPlayed { get; private set; }
        public Vector2 PlayerPosition { get; private set; }
        public Vector2 TargetPosition;
        public bool FreeAim = true;

        NativeReference<int> health, score;
        NativeReference<bool> spawnSuccess;
        Unity.Mathematics.Random random;
        PrototypeScene scene;
        Vector2 previousPosition, playerVelocity, fireOffset = Vector2.up * 0.5f;
        float elapsed, fireCooldown, spawnCooldown, spawnDuration;
        float angle, previousAngle;
        const float Step = 0.01f;

        public void BuildScene()
        {
            if (scene) return;
            scene = gameObject.AddComponent<PrototypeScene>();
            Eye = scene.Build(this);
            Area = Area2D.FromView(Eye);
            scene.BuildBoundary(Area);
            Balls = new NativeList<BallState>(100, Allocator.Persistent);
            Bullets = new NativeList<BulletState>(100, Allocator.Persistent);
            health = new NativeReference<int>(Allocator.Persistent);
            score = new NativeReference<int>(Allocator.Persistent);
            spawnSuccess = new NativeReference<bool>(Allocator.Persistent);
            random = new Unity.Mathematics.Random(Seed == 0 ? 1u : Seed);
            spawnCooldown = spawnDuration = 4f;
            scene.Visualize(0f, 0f, 0f);
        }

        void Start() => BuildScene();

        void Update()
        {
            if (ReadInput)
            {
                if (!IsPlaying && GameInput.StartPressed) StartNewGame();
                FreeAim = !GameInput.LockAim;
                TargetPosition = GameInput.Target(Eye, TargetPosition, Time.deltaTime);
            }
            Advance(Time.deltaTime);
        }

        public void StartNewGame()
        {
            BuildScene();
            Balls.Clear();
            Bullets.Clear();
            random = new Unity.Mathematics.Random(Seed == 0 ? 1u : Seed);
            health.Value = 10;
            score.Value = DisplayScore = 0;
            elapsed = fireCooldown = angle = previousAngle = 0f;
            spawnCooldown = spawnDuration = 4f;
            playerVelocity = Vector2.zero;
            PlayerPosition = previousPosition = TargetPosition = ClampPlayer(TargetPosition);
            fireOffset = Vector2.up * 0.5f;
            IsPlaying = HasPlayed = true;
            scene.ClearEffects();
            scene.Visualize(0f, 0f, 0f);
        }

        Vector2 ClampPlayer(Vector2 position)
        {
            float2 bounds = Area.Extents - 1.74f;
            return new Vector2(Mathf.Clamp(position.x, -bounds.x, bounds.x),
                Mathf.Clamp(position.y, -bounds.y, bounds.y));
        }

        void UpdatePlayer(float deltaTime)
        {
            previousPosition = PlayerPosition;
            previousAngle = angle;
            TargetPosition = ClampPlayer(TargetPosition);
            Vector2 difference = TargetPosition - PlayerPosition;
            if (difference.sqrMagnitude > 0.0001f)
            {
                PlayerPosition = Vector2.SmoothDamp(PlayerPosition, TargetPosition,
                    ref playerVelocity, 0.05f, 40f, deltaTime);
                if (FreeAim)
                {
                    fireOffset = difference.normalized * 0.5f;
                    angle = -Mathf.Atan2(difference.x, difference.y) * Mathf.Rad2Deg;
                }
            }
            fireCooldown -= deltaTime;
            if (fireCooldown <= 0f)
            {
                fireCooldown += 0.1f;
                float radians = math.radians(angle + 180f + random.NextFloat(-5f, 5f));
                AddBullet(PlayerPosition - fireOffset, new float2(-math.sin(radians), math.cos(radians)) * 12f);
            }
        }

        public void AddBullet(float2 position, float2 velocity)
        {
            Bullets.Add(new BulletState { Position = position, Velocity = velocity, TimeRemaining = 1f });
        }

        public void AddBall(float2 position, float2 velocity, int stage = 2, int type = 0) =>
            Balls.Add(BallState.Create(position, velocity, stage, type));

        public void Advance(float deltaTime)
        {
            BuildScene();
            elapsed += deltaTime;
            while (elapsed > Step)
            {
                SimulateStep(Step);
                elapsed -= Step;
            }
            // 原文と同じく、一画面分の計算後に得点と終了を表示へ反映します。
            if (IsPlaying)
            {
                DisplayScore = Score;
                if (Health <= 0) IsPlaying = false;
            }
            scene.Visualize(elapsed, Mathf.LerpAngle(previousAngle, angle, elapsed / Step), elapsed / Step);
        }

        public void SimulateStep(float deltaTime)
        {
            if (IsPlaying) UpdatePlayer(deltaTime);
            JobHandle handle = JobHandle.CombineDependencies(
                new UpdateBallsJob { Balls = Balls, Area = Area, DeltaTime = deltaTime }.Schedule(Balls.Length, default),
                new UpdateBulletsJob { Bullets = Bullets, Area = Area, DeltaTime = deltaTime }.Schedule(Bullets.Length, default));
            handle = new HitJob
            {
                Balls = Balls, Bullets = Bullets, Health = health, Score = score,
                Area = Area, PlayerPosition = PlayerPosition
            }.Schedule(handle);
            handle = new BounceBallsJob { Balls = Balls, Area = Area, DeltaTime = deltaTime }.Schedule(handle);
            spawnCooldown -= deltaTime;
            float2 spawnPosition = default;
            if (spawnCooldown <= 0f)
            {
                spawnPosition = random.NextFloat2(-Area.Extents, Area.Extents);
                handle = new VerifySpawnJob
                {
                    Balls = Balls, Area = Area, Position = spawnPosition,
                    AvoidPosition = PlayerPosition, Success = spawnSuccess
                }.Schedule(handle);
            }
            handle.Complete();
            if (spawnCooldown <= 0f && spawnSuccess.Value)
            {
                spawnCooldown += spawnDuration;
                spawnDuration *= 0.96f;
                float radians = random.NextFloat(0f, 2f * math.PI);
                float speed = math.sqrt(random.NextFloat()) * 4f;
                BallState ball = BallState.Create(spawnPosition,
                    new float2(math.cos(radians), math.sin(radians)) * speed, 2, random.NextInt(0, 3));
                ball.Radius = 0f;
                Balls.Add(ball);
            }
        }

        public Vector2 VisualPlayer(float fraction) => Vector2.LerpUnclamped(previousPosition, PlayerPosition, fraction);

        void OnDestroy()
        {
            if (Balls.IsCreated) Balls.Dispose();
            if (Bullets.IsCreated) Bullets.Dispose();
            if (health.IsCreated) health.Dispose();
            if (score.IsCreated) score.Dispose();
            if (spawnSuccess.IsCreated) spawnSuccess.Dispose();
        }
    }
}
