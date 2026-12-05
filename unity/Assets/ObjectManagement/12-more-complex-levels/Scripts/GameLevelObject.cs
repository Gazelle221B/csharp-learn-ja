using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public class GameLevelObject : PersistableObject
    {
        public void GameUpdate() => GameUpdate(Time.deltaTime);
        public virtual void GameUpdate(float deltaTime) { }
    }
}
