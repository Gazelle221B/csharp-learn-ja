using System.Collections.Generic;
using CSharpLearn.ObjectManagement.Lesson02;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CSharpLearn.ObjectManagement.Lesson04
{
    [CreateAssetMenu(menuName = "Object Management/04 Shape Factory")]
    public sealed class ShapeFactory : Lesson03.ShapeFactory
    {
        private string PoolName => $"{name} Pool ({GetEntityId()})";
        public Scene PoolScene => SceneManager.GetSceneByName(PoolName);

        protected override Shape TakeShape(int shapeId)
        {
            Shape shape = base.TakeShape(shapeId);
            Scene activeScene = SceneManager.GetActiveScene();
            if (shape.gameObject.scene != activeScene)
            {
                SceneManager.MoveGameObjectToScene(shape.gameObject, activeScene);
            }
            return shape;
        }

        protected override void StoreShape(Shape shape)
        {
            Scene scene = PoolScene;
            if (!scene.isLoaded) scene = SceneManager.CreateScene(PoolName);
            SceneManager.MoveGameObjectToScene(shape.gameObject, scene);
        }

        protected override void RestorePools(List<Shape>[] lists)
        {
            Scene scene = PoolScene;
            if (!scene.isLoaded) return;

            foreach (GameObject root in scene.GetRootGameObjects())
            {
                if (!root.activeSelf && root.TryGetComponent(out Shape shape) && shape.OriginFactory == this)
                {
                    lists[shape.ShapeId].Add(shape);
                }
            }
        }
    }
}
