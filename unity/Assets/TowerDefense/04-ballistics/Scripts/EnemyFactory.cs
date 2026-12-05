using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    [CreateAssetMenu(menuName = "Tower Defense/Towers/Enemy Factory")]
    public sealed class EnemyFactory : ScriptableObject
    {
        [SerializeField] Enemy prefab;
        [SerializeField] Vector2 scale = new Vector2(0.5f, 1f);
        [SerializeField] Vector2 speed = new Vector2(0.75f, 1.25f);
        [SerializeField] Vector2 pathOffset = new Vector2(-0.25f, 0.25f);
        Material material;
        public Transform Container { get; set; }
        public Material Material
        {
            get
            {
                if (!material)
                {
                    material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                    material.SetColor("_BaseColor", new Color(0.025f, 0.12f, 0.32f));
                    material.SetFloat("_Smoothness", 0.25f);
                }
                return material;
            }
        }

        public Enemy Get()
        {
            Enemy enemy = prefab ? Instantiate(prefab) : new GameObject("Enemy").AddComponent<Enemy>();
            enemy.transform.SetParent(Container, false);
            enemy.OriginFactory = this;
            enemy.Initialize(Random.Range(scale.x, scale.y), Random.Range(speed.x, speed.y), Random.Range(pathOffset.x, pathOffset.y));
            return enemy;
        }

        public void Reclaim(Enemy enemy)
        {
            Debug.Assert(enemy.OriginFactory == this, "Wrong enemy factory.");
            Destroy(enemy.gameObject);
        }

        void OnDisable()
        {
            if (material) DestroyImmediate(material);
        }
    }
}
