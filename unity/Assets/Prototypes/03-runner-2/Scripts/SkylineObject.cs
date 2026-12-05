using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.Prototypes.Runner2
{
    public class SkylineObject : MonoBehaviour
    {
        public float Extents = 5f;
        public FloatRange Opening = new FloatRange(0f, 100f);
        public GameObject[] OptionalParts = System.Array.Empty<GameObject>();
        public Transform SlowdownItem;
        public ParticleSystem Explosion;
        readonly Stack<SkylineObject> pool = new Stack<SkylineObject>();
        SkylineObject source;
        public SkylineObject Next { get; set; }
        public float MaxX => transform.localPosition.x + Extents;
        public FloatRange GapY => Opening.Shift(transform.localPosition.y);

        public SkylineObject GetInstance(Transform parent)
        {
            SkylineObject instance = pool.Count > 0 ? pool.Pop() : Instantiate(this, parent);
            instance.source = this;
            instance.transform.SetParent(parent, false);
            instance.gameObject.SetActive(true);
            foreach (var part in instance.OptionalParts) part.SetActive(Random.value < 0.5f);
            if (instance.SlowdownItem) instance.SlowdownItem.gameObject.SetActive(Random.value < 0.5f);
            if (instance.Explosion) instance.Explosion.Clear();
            return instance;
        }

        public SkylineObject Recycle()
        {
            SkylineObject next = Next;
            Next = null;
            gameObject.SetActive(false);
            source.pool.Push(this);
            return next;
        }

        public Vector3 PlaceAfter(Vector3 position)
        {
            position.x += Extents;
            transform.localPosition = position;
            position.x += Extents;
            return position;
        }

        public void FillGap(Vector3 position, float length)
        {
            Extents = length * 0.5f;
            position.x += Extents;
            transform.localPosition = position;
        }

        public void Check(Runner runner)
        {
            if (SlowdownItem && SlowdownItem.gameObject.activeSelf &&
                ((Vector2)SlowdownItem.position - runner.Position).sqrMagnitude < 1f)
            {
                SlowdownItem.gameObject.SetActive(false);
                if (Explosion) Explosion.Emit(100);
                runner.SpeedX *= 0.75f;
            }
        }
    }
}
