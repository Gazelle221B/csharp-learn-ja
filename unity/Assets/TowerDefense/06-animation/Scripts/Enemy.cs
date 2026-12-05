using UnityEngine;

namespace CSharpLearn.TowerDefense.Animation
{
    public sealed class Enemy : GameBehavior
    {
        [SerializeField] Transform model;
        [SerializeField] EnemyAnimationConfig animationConfig;
        [SerializeField] EnemyAnimator animator = new EnemyAnimator();
        Animator modelAnimator;
        Collider targetCollider;
        GameTile tileFrom, tileTo;
        Vector3 positionFrom, positionTo;
        Direction direction;
        DirectionChange directionChange;
        float angleFrom, angleTo, progress, progressFactor, speed, pathOffset;

        public float Scale { get; private set; }
        public float Health { get; private set; }
        public TargetPoint Target { get; private set; }
        public bool IsAlive { get; private set; }
        public bool IsValidTarget => IsAlive && animator.CurrentClip == EnemyAnimator.Clip.Move;
        public EnemyAnimator.Clip CurrentAnimation => animator.CurrentClip;
        public double AnimationTime => animator.Time;
        public EnemyAnimator Animation => animator;
        public Transform AnimatedModel => model.GetChild(0);
        public float AnimationWeight(EnemyAnimator.Clip clip) => animator.Weight(clip);
        public void ConfigureAnimation(EnemyAnimationConfig config) => animationConfig = config;
        public Vector3 ModelPosition => model.position;
        public GameTile CurrentTile => tileFrom;
        public float Progress => progress;
        public float ProgressFactor => progressFactor;
        public DirectionChange Turning => directionChange;
        public EnemyFactory OriginFactory { get; set; }
        public EnemyType Type { get; set; }
        public Game Owner { get; set; }

        public void Initialize(float scale, float movementSpeed, float offset, float health = 100f)
        {
            if (!model)
            {
                model = new GameObject("Model").transform;
                model.SetParent(transform, false);
                GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
                cube.name = "Enemy Cube";
                cube.transform.SetParent(model, false);
                cube.transform.localPosition = new Vector3(0f, 0.25f, 0f);
                cube.transform.localScale = Vector3.one * 0.5f;
                DestroyImmediate(cube.GetComponent<BoxCollider>());
                if (OriginFactory) cube.GetComponent<Renderer>().sharedMaterial = OriginFactory.GetMaterial(Type);
            }
            Scale = scale;
            model.localScale = Vector3.one * scale;
            Target = model.GetComponentInChildren<TargetPoint>();
            if (!Target)
            {
                GameObject cube = model.GetChild(0).gameObject;
                cube.layer = 9;
                var sphere = cube.AddComponent<SphereCollider>();
                sphere.radius = 0.25f;
                sphere.isTrigger = true;
                Target = cube.AddComponent<TargetPoint>();
            }
            Target.Configure(this);
            Health = health;
            speed = movementSpeed;
            pathOffset = offset;
            IsAlive = true;
            gameObject.SetActive(true);
            targetCollider = Target.GetComponent<Collider>();
            targetCollider.enabled = false;
            if (!animationConfig)
                animationConfig = Resources.Load<EnemyAnimationConfig>("TowerDefenseAnimation/CubeAnimations");
            modelAnimator = model.GetChild(0).GetComponent<Animator>();
            if (!modelAnimator) modelAnimator = model.GetChild(0).gameObject.AddComponent<Animator>();
            modelAnimator.applyRootMotion = false;
            modelAnimator.cullingMode = AnimatorCullingMode.AlwaysAnimate;
            animator.Configure(modelAnimator, animationConfig);
            animator.PlayIntro();
        }

        public void SpawnOn(GameTile tile)
        {
            Debug.Assert(tile.NextOnPath != null, "Enemy needs a path.");
            tileFrom = tile;
            tileTo = tile.NextOnPath;
            positionFrom = tile.Position;
            direction = tile.PathDirection.ToDirection();
            positionTo = tile.Position + direction.GetHalfVector();
            directionChange = DirectionChange.None;
            angleFrom = angleTo = direction.GetAngle();
            transform.localRotation = direction.GetRotation();
            model.localPosition = new Vector3(pathOffset, 0f, 0f);
            progress = 0f;
            progressFactor = 2f * speed;
            UpdatePosition();
        }

        public override bool GameUpdate(float deltaTime)
        {
            if (!IsAlive) return false;
            if (!animator.IsValid)
                animator.RestoreAfterHotReload(modelAnimator, animationConfig,
                    animationConfig.MoveAnimationSpeed * speed / Scale);
            animator.GameUpdate(deltaTime);
            if (animator.CurrentClip == EnemyAnimator.Clip.Intro)
            {
                if (!animator.IsDone) return true;
                animator.PlayMove(animationConfig.MoveAnimationSpeed * speed / Scale);
                targetCollider.enabled = true;
            }
            else if (animator.CurrentClip >= EnemyAnimator.Clip.Outro)
            {
                if (!animator.IsDone) return true;
                Reclaim();
                return false;
            }
            if (Health <= 0f)
            {
                animator.PlayDying();
                targetCollider.enabled = false;
                return true;
            }
            progress += deltaTime * progressFactor;
            while (progress >= 1f)
            {
                if (tileTo == null)
                {
                    Owner?.EnemyReachedDestination();
                    transform.localPosition = tileFrom.Position;
                    animator.PlayOutro();
                    targetCollider.enabled = false;
                    return true;
                }
                float remainingTime = (progress - 1f) / progressFactor;
                PrepareNextState();
                progress = remainingTime * progressFactor;
            }
            UpdatePosition();
            return true;
        }

        void UpdatePosition()
        {
            if (directionChange == DirectionChange.None)
                transform.localPosition = Vector3.LerpUnclamped(positionFrom, positionTo, progress);
            else
                transform.localRotation = Quaternion.Euler(0f, Mathf.LerpUnclamped(angleFrom, angleTo, progress), 0f);
        }

        void PrepareNextState()
        {
            tileFrom = tileTo;
            tileTo = tileFrom.NextOnPath;
            positionFrom = positionTo;
            angleFrom = angleTo;
            if (tileTo == null)
            {
                positionTo = tileFrom.Position;
                PrepareStraight(2f * speed);
                return;
            }
            Direction nextDirection = tileFrom.PathDirection.ToDirection();
            directionChange = direction.GetDirectionChangeTo(nextDirection);
            direction = nextDirection;
            positionTo = tileFrom.Position + direction.GetHalfVector();
            switch (directionChange)
            {
                case DirectionChange.None:
                    PrepareStraight(speed);
                    break;
                case DirectionChange.TurnRight:
                    PrepareCorner(90f, pathOffset - 0.5f, 0.5f - pathOffset);
                    break;
                case DirectionChange.TurnLeft:
                    PrepareCorner(-90f, pathOffset + 0.5f, 0.5f + pathOffset);
                    break;
                default:
                    angleTo = angleFrom + (pathOffset < 0f ? 180f : -180f);
                    model.localPosition = new Vector3(pathOffset, 0f, 0f);
                    transform.localPosition = positionFrom;
                    progressFactor = speed / (Mathf.PI * Mathf.Max(Mathf.Abs(pathOffset), 0.2f));
                    break;
            }
        }

        void PrepareStraight(float factor)
        {
            directionChange = DirectionChange.None;
            angleTo = direction.GetAngle();
            model.localPosition = new Vector3(pathOffset, 0f, 0f);
            transform.localRotation = direction.GetRotation();
            progressFactor = factor;
        }

        void PrepareCorner(float angle, float modelOffset, float radius)
        {
            angleTo = angleFrom + angle;
            model.localPosition = new Vector3(modelOffset, 0f, 0f);
            transform.localPosition = positionFrom + direction.GetHalfVector();
            progressFactor = speed / (Mathf.PI * 0.5f * radius);
        }

        public override void Reclaim()
        {
            animator.Stop();
            if (targetCollider) targetCollider.enabled = false;
            IsAlive = false;
            gameObject.SetActive(false);
            if (OriginFactory) OriginFactory.Reclaim(this);
        }

        public void ApplyDamage(float damage)
        {
            Debug.Assert(damage >= 0f, "Damage must be positive.");
            if (IsValidTarget) Health -= damage;
        }

        void OnDestroy() => animator.Destroy();
    }
}
