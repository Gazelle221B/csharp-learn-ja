using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson10
{
    public abstract class SpawnZone : PersistableObject
    {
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
            }
            public SatelliteConfiguration satellite;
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
            int satelliteCount = spawnConfig.satellite.amount.RandomValueInRange;
            for (int i = 0; i < satelliteCount; i++) CreateSatelliteFor(shape);
        }
        private void CreateSatelliteFor(Shape focalShape)
        {
            int factoryIndex = Random.Range(0, spawnConfig.factories.Length);
            Shape shape = spawnConfig.factories[factoryIndex].GetRandom();
            shape.transform.localRotation = Random.rotation;
            shape.transform.localScale = focalShape.transform.localScale * spawnConfig.satellite.relativeScale.RandomValueInRange;
            SetupColor(shape);
            shape.AddBehavior<SatelliteShapeBehavior>().Initialize(shape, focalShape,
                spawnConfig.satellite.orbitRadius.RandomValueInRange,
                spawnConfig.satellite.orbitFrequency.RandomValueInRange);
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
