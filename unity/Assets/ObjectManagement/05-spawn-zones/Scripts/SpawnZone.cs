using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson05
{
    public abstract class SpawnZone : MonoBehaviour
    {
        public abstract Vector3 SpawnPoint { get; }
    }
}
