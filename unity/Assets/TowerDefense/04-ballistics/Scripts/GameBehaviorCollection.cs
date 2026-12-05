using System.Collections.Generic;
namespace CSharpLearn.TowerDefense.Ballistics
{
    public sealed class GameBehaviorCollection
    {
        readonly List<GameBehavior> behaviors = new List<GameBehavior>();
        public int Count => behaviors.Count;
        public GameBehavior this[int index] => behaviors[index];
        public void Add(GameBehavior behavior) => behaviors.Add(behavior);
        public void GameUpdate(float deltaTime)
        {
            for (int i = 0; i < behaviors.Count; i++)
            {
                if (behaviors[i].GameUpdate(deltaTime)) continue;
                int last = behaviors.Count - 1;
                behaviors[i] = behaviors[last];
                behaviors.RemoveAt(last);
                i--;
            }
        }
        public void Clear()
        {
            foreach (GameBehavior behavior in behaviors) behavior.Reclaim();
            behaviors.Clear();
        }
    }
}
