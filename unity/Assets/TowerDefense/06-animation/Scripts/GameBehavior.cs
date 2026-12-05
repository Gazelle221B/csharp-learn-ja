using UnityEngine;
namespace CSharpLearn.TowerDefense.Animation
{
    public abstract class GameBehavior : MonoBehaviour
    {
        public abstract bool GameUpdate(float deltaTime);
        public abstract void Reclaim();
    }
}
