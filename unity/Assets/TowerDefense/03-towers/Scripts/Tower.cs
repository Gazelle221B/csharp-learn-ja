using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.TowerDefense.Towers
{
    public sealed class Tower : MonoBehaviour
    {
        const int EnemyLayerMask = 1 << 9;
        static readonly Collider[] targetsBuffer = new Collider[100];
        [SerializeField, Range(1.5f, 10.5f)] float targetingRange = 1.5f;
        [SerializeField, Range(1f, 100f)] float damagePerSecond = 10f;
        [SerializeField] Transform turret, laserBeam;
        readonly List<Material> materials = new List<Material>();
        TargetPoint target;
        Vector3 laserScale = new Vector3(0.2f, 0.2f, 1f);

        public TargetPoint Target => target;
        public float TargetingRange => targetingRange;
        public float DamagePerSecond => damagePerSecond;
        public Transform Laser => laserBeam;
        public Transform Turret => turret;

        public void Configure(float range = 1.5f, float damage = 10f)
        {
            targetingRange = range;
            damagePerSecond = damage;
            if (turret) return;
            var body = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            body.SetColor("_BaseColor", new Color(0.78f, 0.78f, 0.72f));
            body.SetFloat("_Smoothness", 0.15f);
            materials.Add(body);
            Cube("Tower", new Vector3(0f, 0.75f, 0f), Vector3.one * 0.5f, body);
            turret = Cube("Turret", new Vector3(0f, 1.25f, 0f), Vector3.one * 0.5f, body);
            var beam = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            beam.SetColor("_BaseColor", new Color(2f, 0.02f, 0.01f, 0.65f));
            beam.SetFloat("_Surface", 1f);
            beam.SetFloat("_Blend", 0f);
            beam.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            beam.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
            beam.SetFloat("_ZWrite", 0f);
            beam.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            beam.renderQueue = (int)RenderQueue.Transparent;
            materials.Add(beam);
            laserBeam = Cube("Laser beam", turret.localPosition, Vector3.zero, beam);
            laserBeam.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
            laserBeam.GetComponent<Renderer>().receiveShadows = false;
        }

        Transform Cube(string objectName, Vector3 position, Vector3 scale, Material material)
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

        public void GameUpdate(float deltaTime)
        {
            if (TrackTarget() || AcquireTarget())
            {
                Vector3 point = target.Position;
                turret.LookAt(point);
                laserBeam.rotation = turret.rotation;
                float distance = Vector3.Distance(turret.position, point);
                laserScale.z = distance;
                laserBeam.localScale = laserScale;
                laserBeam.position = turret.position + laserBeam.forward * (distance * 0.5f);
                target.Enemy.ApplyDamage(damagePerSecond * deltaTime);
            }
            else laserBeam.localScale = Vector3.zero;
        }

        public bool TrackTarget()
        {
            if (!target || !target.Enemy.IsAlive)
            {
                target = null;
                return false;
            }
            Vector3 difference = transform.position - target.Position;
            float radius = targetingRange + 0.125f * target.Enemy.Scale;
            if (difference.x * difference.x + difference.z * difference.z > radius * radius)
            {
                target = null;
                return false;
            }
            return true;
        }

        public bool AcquireTarget()
        {
            Vector3 a = transform.position;
            int hits = Physics.OverlapCapsuleNonAlloc(a, a + Vector3.up * 2f, targetingRange,
                targetsBuffer, EnemyLayerMask, QueryTriggerInteraction.Collide);
            if (hits == 0)
            {
                target = null;
                return false;
            }
            target = targetsBuffer[Random.Range(0, hits)].GetComponent<TargetPoint>();
            Debug.Assert(target != null, "Enemy collider needs a target point.");
            return target != null;
        }

        void OnDrawGizmosSelected()
        {
            Gizmos.color = Color.yellow;
            Gizmos.DrawWireSphere(transform.position + Vector3.up * 0.01f, targetingRange);
            if (target) Gizmos.DrawLine(turret.position, target.Position);
        }

        void OnDestroy()
        {
            foreach (Material material in materials) if (material) DestroyImmediate(material);
        }
    }
}
