using CSharpLearn.ObjectManagement.Lesson06;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson07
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

            public MovementDirection movementDirection;
            public FloatRange speed;
            public FloatRange angularSpeed;
            public FloatRange scale;
            public ColorRangeHSV color;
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

        public virtual void ConfigureSpawn(Shape shape)
        {
            Transform t = shape.transform;
            t.localPosition = SpawnPoint;
            t.localRotation = Random.rotation;
            t.localScale = Vector3.one * spawnConfig.scale.RandomValueInRange;
            shape.SetColor(spawnConfig.color.RandomInRange);
            shape.AngularVelocity = Random.onUnitSphere * spawnConfig.angularSpeed.RandomValueInRange;

            Vector3 direction;
            switch (spawnConfig.movementDirection)
            {
                case SpawnConfiguration.MovementDirection.Upward:
                    direction = transform.up;
                    break;
                case SpawnConfiguration.MovementDirection.Outward:
                    direction = (t.localPosition - transform.position).normalized;
                    break;
                case SpawnConfiguration.MovementDirection.Random:
                    direction = Random.onUnitSphere;
                    break;
                default:
                    direction = transform.forward;
                    break;
            }
            shape.Velocity = direction * spawnConfig.speed.RandomValueInRange;
        }
    }
}
