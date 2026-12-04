using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson05
{
    public sealed class GameLevel : MonoBehaviour
    {
        [SerializeField] private SpawnZone spawnZone;

        private void Start()
        {
            if (Game.Instance) Game.Instance.SpawnZoneOfLevel = spawnZone;
        }
    }
}
