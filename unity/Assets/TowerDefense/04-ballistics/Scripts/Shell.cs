using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public sealed class Shell : WarEntity
    {
        Vector3 launchPoint, targetPoint, launchVelocity;
        float age, blastRadius, damage;
        public float Age => age;
        public Vector3 LaunchVelocity => launchVelocity;

        public void Initialize(Vector3 launchPoint, Vector3 targetPoint, Vector3 launchVelocity,
            float blastRadius, float damage)
        {
            this.launchPoint = launchPoint;
            this.targetPoint = targetPoint;
            this.launchVelocity = launchVelocity;
            this.blastRadius = blastRadius;
            this.damage = damage;
            age = 0f;
            transform.position = launchPoint;
        }

        public static Vector3 PositionAt(Vector3 launchPoint, Vector3 velocity, float time)
        {
            Vector3 position = launchPoint + velocity * time;
            position.y -= 0.5f * 9.81f * time * time;
            return position;
        }

        public override bool GameUpdate(float deltaTime)
        {
            age += deltaTime;
            Vector3 position = PositionAt(launchPoint, launchVelocity, age);
            if (position.y <= 0f)
            {
                Game.SpawnExplosion().Initialize(targetPoint, blastRadius, damage);
                Reclaim();
                return false;
            }
            transform.position = position;
            Vector3 direction = launchVelocity;
            direction.y -= 9.81f * age;
            transform.rotation = Quaternion.LookRotation(direction);
            Game.SpawnExplosion().Initialize(position, 0.1f);
            return true;
        }
    }
}
