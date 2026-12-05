using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public abstract class SpawnZone : GameLevelObject
    {
        [SerializeField, Range(0f, 50f)] private float spawnSpeed;
        [SerializeField, HideInInspector] protected float spawnProgress;

        public float SpawnProgress => spawnProgress;

        public override void GameUpdate(float deltaTime)
        {
            spawnProgress += deltaTime * spawnSpeed;
            while (spawnProgress >= 1f)
            {
                spawnProgress -= 1f;
                SpawnShapes();
            }
        }

        public override void Save(GameDataWriter writer)
        {
            base.Save(writer);
            writer.Write(spawnProgress);
        }

        public override void Load(GameDataReader reader)
        {
            // 単体ゾーンは、以前から位置・向き・大きさを保存しています。
            base.Load(reader);
            LoadSpawnProgress(reader);
        }

        protected void LoadSpawnProgress(GameDataReader reader)
        {
            spawnProgress = reader.Version >= 7 ? reader.ReadFloat() : 0f;
            if (spawnProgress < 0f || spawnProgress >= 1f)
            {
                throw new System.IO.InvalidDataException("生成の進み具合が不正です。");
            }
        }

        [System.Serializable]
        public struct SpawnConfiguration
        {
            public enum MovementDirection
            {
                Forward,
                Upward,
                Outward,
                Random
            }

            public ShapeFactory[] factories;
            public MovementDirection movementDirection;
            public FloatRange speed;
            public FloatRange angularSpeed;
            public FloatRange scale;
            public ColorRangeHSV color;
            public bool uniformColor;
            public MovementDirection oscillationDirection;
            public FloatRange oscillationAmplitude;
            public FloatRange oscillationFrequency;
            [System.Serializable]
            public struct SatelliteConfiguration
            {
                public IntRange amount;
                public FloatRange relativeScale;
                public FloatRange orbitRadius;
                public FloatRange orbitFrequency;
                public bool uniformLifecycles;
            }
            public SatelliteConfiguration satellite;

            [System.Serializable]
            public struct LifecycleConfiguration
            {
                [FloatRangeSlider(0f, 2f)] public FloatRange growingDuration;
                [FloatRangeSlider(0f, 100f)] public FloatRange adultDuration;
                [FloatRangeSlider(0f, 2f)] public FloatRange dyingDuration;

                public Vector3 RandomDurations => new Vector3(
                    growingDuration.RandomValueInRange,
                    adultDuration.RandomValueInRange,
                    dyingDuration.RandomValueInRange);
            }
            public LifecycleConfiguration lifecycle;
        }

        [SerializeField]
        protected SpawnConfiguration spawnConfig = new SpawnConfiguration
        {
            speed = new FloatRange { min = 0f, max = 2f },
            angularSpeed = new FloatRange { min = 0f, max = 90f },
            scale = new FloatRange { min = 0.1f, max = 1f },
            color = new ColorRangeHSV
            {
                hue = new FloatRange { min = 0f, max = 1f },
                saturation = new FloatRange { min = 0.5f, max = 1f },
                value = new FloatRange { min = 0.25f, max = 1f }
            }
        };

        public abstract Vector3 SpawnPoint { get; }

        public virtual void SpawnShapes()
        {
            int factoryIndex = Random.Range(0, spawnConfig.factories.Length);
            Shape shape = spawnConfig.factories[factoryIndex].GetRandom();
            shape.gameObject.layer = gameObject.layer;

            Transform t = shape.transform;
            t.localPosition = SpawnPoint;
            t.localRotation = Random.rotation;
            t.localScale = Vector3.one * spawnConfig.scale.RandomValueInRange;
            SetupColor(shape);
            float angularSpeed = spawnConfig.angularSpeed.RandomValueInRange;
            if (angularSpeed != 0f)
            {
                shape.AddBehavior<RotationShapeBehavior>().AngularVelocity = Random.onUnitSphere * angularSpeed;
            }
            float speed = spawnConfig.speed.RandomValueInRange;
            if (speed != 0f)
            {
                shape.AddBehavior<MovementShapeBehavior>().Velocity =
                    GetDirectionVector(spawnConfig.movementDirection, t) * speed;
            }
            SetupOscillation(shape);
            Vector3 lifecycleDurations = spawnConfig.lifecycle.RandomDurations;
            int satelliteCount = spawnConfig.satellite.amount.RandomValueInRange;
            for (int i = 0; i < satelliteCount; i++)
            {
                CreateSatelliteFor(shape, spawnConfig.satellite.uniformLifecycles
                    ? lifecycleDurations : spawnConfig.lifecycle.RandomDurations);
            }
            // 衛星の大きさを決めたあとで、中心の形を縮めます。
            SetupLifecycle(shape, lifecycleDurations);
        }
        private void CreateSatelliteFor(Shape focalShape, Vector3 lifecycleDurations)
        {
            int factoryIndex = Random.Range(0, spawnConfig.factories.Length);
            Shape shape = spawnConfig.factories[factoryIndex].GetRandom();
            shape.gameObject.layer = gameObject.layer;
            shape.transform.localRotation = Random.rotation;
            shape.transform.localScale = focalShape.transform.localScale * spawnConfig.satellite.relativeScale.RandomValueInRange;
            SetupColor(shape);
            shape.AddBehavior<SatelliteShapeBehavior>().Initialize(shape, focalShape,
                spawnConfig.satellite.orbitRadius.RandomValueInRange,
                spawnConfig.satellite.orbitFrequency.RandomValueInRange);
            SetupLifecycle(shape, lifecycleDurations);
        }

        private void SetupLifecycle(Shape shape, Vector3 durations)
        {
            if (durations.y > 0f || (durations.x > 0f && durations.z > 0f))
            {
                shape.AddBehavior<LifecycleShapeBehavior>().Initialize(
                    shape, durations.x, durations.y, durations.z);
            }
            else if (durations.x > 0f)
            {
                shape.AddBehavior<GrowingShapeBehavior>().Initialize(shape, durations.x);
            }
            else if (durations.z > 0f)
            {
                shape.AddBehavior<DyingShapeBehavior>().Initialize(shape, durations.z);
            }
        }

        private void SetupColor(Shape shape)
        {
            if (spawnConfig.uniformColor) shape.SetColor(spawnConfig.color.RandomInRange);
            else
            {
                for (int i = 0; i < shape.ColorCount; i++) shape.SetColor(spawnConfig.color.RandomInRange, i);
            }
        }
        private void SetupOscillation(Shape shape)
        {
            float amplitude = spawnConfig.oscillationAmplitude.RandomValueInRange;
            float frequency = spawnConfig.oscillationFrequency.RandomValueInRange;
            if (amplitude == 0f || frequency == 0f) return;
            OscillationShapeBehavior oscillation = shape.AddBehavior<OscillationShapeBehavior>();
            oscillation.Offset = GetDirectionVector(spawnConfig.oscillationDirection, shape.transform) * amplitude;
            oscillation.Frequency = frequency;
        }
        private Vector3 GetDirectionVector(SpawnConfiguration.MovementDirection direction, Transform t)
        {
            switch (direction)
            {
                case SpawnConfiguration.MovementDirection.Upward: return transform.up;
                case SpawnConfiguration.MovementDirection.Outward: return (t.localPosition - transform.position).normalized;
                case SpawnConfiguration.MovementDirection.Random: return Random.onUnitSphere;
                default: return transform.forward;
            }
        }
    }
}
