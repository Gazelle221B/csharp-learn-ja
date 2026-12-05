using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.TowerDefense.Ballistics
{
    [CreateAssetMenu(menuName = "CSharpLearn/Tower Defense 04/War Factory")]
    public sealed class WarFactory : ScriptableObject
    {
        Material shellMaterial, explosionMaterial;
        public Transform Container { get; set; }
        public Shell Shell => Create<Shell>(PrimitiveType.Cube, "Shell", false);
        public Explosion Explosion => Create<Explosion>(PrimitiveType.Sphere, "Explosion", true);

        T Create<T>(PrimitiveType shape, string objectName, bool transparent) where T : WarEntity
        {
            var owner = GameObject.CreatePrimitive(shape);
            owner.name = objectName;
            owner.transform.SetParent(Container, false);
            owner.transform.localScale = Vector3.one * 0.25f;
            DestroyImmediate(owner.GetComponent<Collider>());
            var renderer = owner.GetComponent<MeshRenderer>();
            renderer.shadowCastingMode = transparent ? ShadowCastingMode.Off : ShadowCastingMode.On;
            if (transparent)
            {
                if (!explosionMaterial)
                {
                    explosionMaterial = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
                    explosionMaterial.SetColor("_BaseColor", new Color(0f, 0f, 0f, 0f));
                    explosionMaterial.SetFloat("_Surface", 1f);
                    explosionMaterial.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
                    explosionMaterial.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
                    explosionMaterial.SetFloat("_ZWrite", 0f);
                    explosionMaterial.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
                    explosionMaterial.renderQueue = (int)RenderQueue.Transparent;
                }
                renderer.sharedMaterial = explosionMaterial;
            }
            else
            {
                if (!shellMaterial)
                {
                    shellMaterial = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                    shellMaterial.SetColor("_BaseColor", new Color(0.15f, 0.17f, 0.16f));
                }
                renderer.sharedMaterial = shellMaterial;
            }
            var entity = owner.AddComponent<T>();
            entity.OriginFactory = this;
            return entity;
        }

        public void Reclaim(WarEntity entity)
        {
            Debug.Assert(entity.OriginFactory == this, "Wrong factory reclaimed a war entity.");
            DestroyImmediate(entity.gameObject);
        }

        void OnDisable()
        {
            if (shellMaterial) DestroyImmediate(shellMaterial);
            if (explosionMaterial) DestroyImmediate(explosionMaterial);
        }
    }
}
