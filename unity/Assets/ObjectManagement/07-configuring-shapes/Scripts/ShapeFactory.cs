using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CSharpLearn.ObjectManagement.Lesson07
{
    [CreateAssetMenu(menuName = "Object Management/07 Shape Factory")]
    public sealed class ShapeFactory : ScriptableObject
    {
        [SerializeField] private Shape[] prefabs;
        [SerializeField] private Material[] materials;
        [SerializeField] private bool recycle = true;

        private List<Shape>[] pools;

        private string PoolName => $"{name} Pool ({GetEntityId()})";
        public Scene PoolScene => SceneManager.GetSceneByName(PoolName);

        public bool HasVariant(int shapeId, int materialId)
        {
            return prefabs != null && shapeId >= 0 && shapeId < prefabs.Length && prefabs[shapeId]
                && materials != null && materialId >= 0 && materialId < materials.Length && materials[materialId];
        }

        public Shape Get(int shapeId, int materialId = 0)
        {
            Shape shape = TakeShape(shapeId);
            shape.SetMaterial(this, shapeId, materials[materialId], materialId);
            shape.SetColor(Color.white);
            shape.AngularVelocity = Vector3.zero;
            shape.Velocity = Vector3.zero;
            shape.gameObject.SetActive(true);
            return shape;
        }

        public Shape GetRandom() => Get(Random.Range(0, prefabs.Length), Random.Range(0, materials.Length));

        public void Reclaim(Shape shape)
        {
            if (shape.OriginFactory != this || !shape.gameObject.activeSelf) return;
            if (!recycle)
            {
                Destroy(shape.gameObject);
                return;
            }

            PreparePools();
            Scene scene = PoolScene;
            if (!scene.isLoaded) scene = SceneManager.CreateScene(PoolName);
            SceneManager.MoveGameObjectToScene(shape.gameObject, scene);
            pools[shape.ShapeId].Add(shape);
            shape.gameObject.SetActive(false);
        }

        private Shape TakeShape(int shapeId)
        {
            Shape shape = null;
            if (recycle)
            {
                PreparePools();
                List<Shape> pool = pools[shapeId];
                while (pool.Count > 0 && !shape)
                {
                    int last = pool.Count - 1;
                    shape = pool[last];
                    pool.RemoveAt(last);
                }
            }
            if (!shape) shape = Instantiate(prefabs[shapeId]);

            Scene activeScene = SceneManager.GetActiveScene();
            if (shape.gameObject.scene != activeScene)
            {
                SceneManager.MoveGameObjectToScene(shape.gameObject, activeScene);
            }
            return shape;
        }

        private void PreparePools()
        {
            if (pools != null) return;

            pools = new List<Shape>[prefabs.Length];
            for (int i = 0; i < pools.Length; i++) pools[i] = new List<Shape>();
            Scene scene = PoolScene;
            if (!scene.isLoaded) return;

            foreach (GameObject root in scene.GetRootGameObjects())
            {
                if (!root.activeSelf && root.TryGetComponent(out Shape shape) && shape.OriginFactory == this)
                {
                    pools[shape.ShapeId].Add(shape);
                }
            }
        }
    }
}
