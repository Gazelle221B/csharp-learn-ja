using UnityEngine;
namespace CSharpLearn.TowerDefense.Scenarios
{
    public abstract class GameBehavior : MonoBehaviour
    {
        public abstract bool GameUpdate(float deltaTime);
        public abstract void Reclaim();
    }
}
