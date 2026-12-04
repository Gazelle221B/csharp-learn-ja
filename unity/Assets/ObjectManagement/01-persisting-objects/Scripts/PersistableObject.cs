using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson01
{
    public class PersistableObject : MonoBehaviour
    {
        public void RandomizeTransform()
        {
            transform.localPosition = Random.insideUnitSphere * 5f;
            transform.localRotation = Random.rotation;
            transform.localScale = Vector3.one * Random.Range(0.1f, 1f);
        }

        public virtual void Save(GameDataWriter writer)
        {
            writer.Write(transform.localPosition);
            writer.Write(transform.localRotation);
            writer.Write(transform.localScale);
        }
    }
}
