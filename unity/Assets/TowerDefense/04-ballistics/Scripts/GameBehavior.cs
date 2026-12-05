using UnityEngine;
namespace CSharpLearn.TowerDefense.Ballistics
{
    public abstract class GameBehavior : MonoBehaviour
    {
        public abstract bool GameUpdate(float deltaTime);
        public abstract void Reclaim();
    }
}
