using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public sealed class MortarTower : Tower
    {
        [SerializeField, Range(0.5f, 2f)] float shotsPerSecond = 1f;
        [SerializeField, Range(0.5f, 3f)] float shellBlastRadius = 1.5f;
        [SerializeField, Range(1f, 100f)] float shellDamage = 15f;
        [SerializeField] Transform mortar;
        readonly List<Material> materials = new List<Material>();
        float launchProgress, launchSpeed;
        public override TowerType TowerType => TowerType.Mortar;
        public Transform Mortar => mortar;
        public float LaunchProgress => launchProgress;
        public float LaunchSpeed => launchSpeed;

        public void Configure(float range = 3.5f, float shots = 1f, float blast = 1.5f, float damage = 15f)
        {
            targetingRange = range;
            shotsPerSecond = shots;
            shellBlastRadius = blast;
            shellDamage = damage;
            if (!mortar)
            {
                var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                material.SetColor("_BaseColor", new Color(0.4f, 0.43f, 0.4f));
                materials.Add(material);
                CreateCube("Base", new Vector3(0f, 0.7f, 0f), Vector3.one * 0.5f, material);
                mortar = new GameObject("Mortar").transform;
                mortar.SetParent(transform, false);
                mortar.localPosition = Vector3.up;
                var barrel = CreateCube("Barrel", new Vector3(0f, 0f, 0.25f), new Vector3(0.35f, 0.35f, 0.7f), material);
                barrel.SetParent(mortar, false);
            }
            launchSpeed = CalculateLaunchSpeed(targetingRange, mortar.position.y);
        }

        Transform CreateCube(string objectName, Vector3 position, Vector3 scale, Material material)
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = objectName;
            cube.transform.SetParent(transform, false);
            cube.transform.localPosition = position;
            cube.transform.localScale = scale;
            cube.GetComponent<Renderer>().sharedMaterial = material;
            DestroyImmediate(cube.GetComponent<BoxCollider>());
            return cube.transform;
        }

        // 敵の最大半径0.25と、丸め誤差用の0.00001も射程に含めます。
        public static float CalculateLaunchSpeed(float range, float height)
        {
            float x = range + 0.25001f;
            float y = -height;
            return Mathf.Sqrt(9.81f * (y + Mathf.Sqrt(x * x + y * y)));
        }

        public static bool TryGetLaunch(Vector3 launchPoint, Vector3 targetPoint, float speed,
            out Vector3 velocity, out float flightTime)
        {
            Vector2 direction = new Vector2(targetPoint.x - launchPoint.x, targetPoint.z - launchPoint.z);
            float x = direction.magnitude;
            float y = -launchPoint.y;
            float s2 = speed * speed;
            float r = s2 * s2 - 9.81f * (9.81f * x * x + 2f * y * s2);
            velocity = Vector3.zero;
            flightTime = 0f;
            if (speed <= 0f || x <= 0.00001f || r < 0f) return false;
            direction /= x;
            float tangent = (s2 + Mathf.Sqrt(r)) / (9.81f * x);
            float cosine = Mathf.Cos(Mathf.Atan(tangent));
            velocity = new Vector3(speed * cosine * direction.x, speed * cosine * tangent,
                speed * cosine * direction.y);
            flightTime = x / (speed * cosine);
            return true;
        }

        public override void GameUpdate(float deltaTime)
        {
            launchProgress += shotsPerSecond * deltaTime;
            while (launchProgress >= 1f)
            {
                if (AcquireTarget(out TargetPoint target))
                {
                    Launch(target);
                    launchProgress -= 1f;
                }
                else launchProgress = 0.999f;
            }
        }

        void OnValidate()
        {
            if (mortar) launchSpeed = CalculateLaunchSpeed(targetingRange, mortar.position.y);
        }

        public void Launch(TargetPoint target)
        {
            Vector3 targetPoint = target.Position;
            targetPoint.y = 0f;
            if (!TryGetLaunch(mortar.position, targetPoint, launchSpeed, out Vector3 velocity, out _)) return;
            mortar.rotation = Quaternion.LookRotation(velocity);
            Game.SpawnShell().Initialize(mortar.position, targetPoint, velocity, shellBlastRadius, shellDamage);
        }

        void OnDestroy()
        {
            foreach (Material material in materials) if (material) DestroyImmediate(material);
        }
    }
}
