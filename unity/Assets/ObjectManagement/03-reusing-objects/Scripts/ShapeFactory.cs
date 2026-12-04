using System.Collections.Generic;
using CSharpLearn.ObjectManagement.Lesson02;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson03
{
    [CreateAssetMenu(menuName = "Object Management/03 Shape Factory")]
    public class ShapeFactory : Lesson02.ShapeFactory
    {
        [SerializeField] protected bool recycle = true;
        private List<Shape>[] pools;

        protected override Shape TakeShape(int shapeId)
        {
            if (recycle)
            {
                PreparePools();
                List<Shape> pool = pools[shapeId];
                while (pool.Count > 0)
                {
                    int last = pool.Count - 1;
                    Shape shape = pool[last];
                    pool.RemoveAt(last);
                    if (shape) return shape;
                }
            }
            return base.TakeShape(shapeId);
        }

        public override void Reclaim(Shape shape)
        {
            if (shape.OriginFactory != this || !shape.gameObject.activeSelf) return;
            if (!recycle)
            {
                base.Reclaim(shape);
                return;
            }

            PreparePools();
            StoreShape(shape);
            pools[shape.ShapeId].Add(shape);
            shape.gameObject.SetActive(false);
        }

        private void PreparePools()
        {
            if (pools != null) return;

            pools = new List<Shape>[prefabs.Length];
            for (int i = 0; i < pools.Length; i++) pools[i] = new List<Shape>();
            RestorePools(pools);
        }

        protected virtual void StoreShape(Shape shape) { }
        protected virtual void RestorePools(List<Shape>[] lists) { }
    }
}
