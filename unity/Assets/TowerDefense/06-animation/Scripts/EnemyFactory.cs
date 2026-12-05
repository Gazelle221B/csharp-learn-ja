using UnityEngine;

namespace CSharpLearn.TowerDefense.Animation
{
    [CreateAssetMenu(menuName = "Tower Defense/Animation/Enemy Factory")]
    public sealed class EnemyFactory : ScriptableObject
    {
        [System.Serializable]
        sealed class EnemyConfig
        {
            public Enemy prefab;
            public Vector2 scale, speed, pathOffset, health;

            public EnemyConfig(float scale, float speed, float health)
            {
                this.scale = Vector2.one * scale;
                this.speed = Vector2.one * speed;
                this.health = Vector2.one * health;
                pathOffset = new Vector2(-0.25f, 0.25f);
            }
        }

        [SerializeField] EnemyConfig small = new EnemyConfig(0.5f, 1.5f, 50f);
        [SerializeField] EnemyConfig medium = new EnemyConfig(1f, 1f, 100f);
        [SerializeField] EnemyConfig large = new EnemyConfig(1.5f, 0.75f, 200f);
        readonly Material[] materials = new Material[3];
        public Transform Container { get; set; }
        public Material Material => GetMaterial(EnemyType.Medium);

        public Material GetMaterial(EnemyType type)
        {
            int index = (int)type;
            if (!materials[index])
            {
                var material = materials[index] = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                Color color = type == EnemyType.Small ? new Color(0.95f, 0.7f, 0.06f) :
                    type == EnemyType.Large ? new Color(0.7f, 0.04f, 0.035f) : new Color(0.025f, 0.12f, 0.32f);
                material.SetColor("_BaseColor", color);
                material.SetFloat("_Smoothness", 0.25f);
            }
            return materials[index];
        }

        EnemyConfig GetConfig(EnemyType type)
        {
            switch (type)
            {
                case EnemyType.Small: return small;
                case EnemyType.Medium: return medium;
                case EnemyType.Large: return large;
                default: throw new System.ArgumentOutOfRangeException(nameof(type));
            }
        }

        public void ConfigureType(EnemyType type, Vector2 scale, Vector2 speed, Vector2 pathOffset, Vector2 health)
        {
            EnemyConfig config = GetConfig(type);
            config.scale = scale;
            config.speed = speed;
            config.pathOffset = pathOffset;
            config.health = health;
        }

        public Enemy Get(EnemyType type = EnemyType.Medium)
        {
            EnemyConfig config = GetConfig(type);
            Enemy enemy = config.prefab ? Instantiate(config.prefab) : new GameObject("Enemy " + type).AddComponent<Enemy>();
            enemy.transform.SetParent(Container, false);
            enemy.OriginFactory = this;
            enemy.Type = type;
            enemy.Initialize(Random.Range(config.scale.x, config.scale.y), Random.Range(config.speed.x, config.speed.y),
                Random.Range(config.pathOffset.x, config.pathOffset.y), Random.Range(config.health.x, config.health.y));
            return enemy;
        }

        public void Reclaim(Enemy enemy)
        {
            Debug.Assert(enemy.OriginFactory == this, "Wrong enemy factory.");
            Destroy(enemy.gameObject);
        }

        void OnDisable()
        {
            foreach (Material material in materials) if (material) DestroyImmediate(material);
        }
    }
}
