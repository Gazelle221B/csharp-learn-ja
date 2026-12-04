using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson06
{
    public abstract class SpawnZone : PersistableObject
    {
        public abstract Vector3 SpawnPoint { get; }
    }
}
