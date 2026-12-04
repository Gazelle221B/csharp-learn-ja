using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson02
{
    [CreateAssetMenu(menuName = "Object Management/02 Shape Factory")]
    public class ShapeFactory : ScriptableObject
    {
        [SerializeField] protected Shape[] prefabs;
        [SerializeField] private Material[] materials;

        public bool HasVariant(int shapeId, int materialId)
        {
            return prefabs != null && shapeId >= 0 && shapeId < prefabs.Length && prefabs[shapeId]
                && materials != null && materialId >= 0 && materialId < materials.Length && materials[materialId];
        }

        public virtual Shape Get(int shapeId, int materialId = 0)
        {
            Shape shape = TakeShape(shapeId);
            shape.SetMaterial(this, shapeId, materials[materialId], materialId);
            shape.SetColor(Color.white);
            shape.gameObject.SetActive(true);
            return shape;
        }

        protected virtual Shape TakeShape(int shapeId) => Instantiate(prefabs[shapeId]);

        public Shape GetRandom() => Get(Random.Range(0, prefabs.Length), Random.Range(0, materials.Length));

        public virtual void Reclaim(Shape shape) => Destroy(shape.gameObject);
    }
}
