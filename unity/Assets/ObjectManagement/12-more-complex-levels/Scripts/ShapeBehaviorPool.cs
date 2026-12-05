using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson12
{
    public static class ShapeBehaviorPool<T> where T : ShapeBehavior, new()
    {
        private static readonly System.Collections.Generic.Stack<T> pool = new System.Collections.Generic.Stack<T>();
        public static T Get()
        {
            if (pool.Count > 0)
            {
                T behavior = pool.Pop();
#if UNITY_EDITOR
                behavior.IsReclaimed = false;
#endif
                return behavior;
            }
#if UNITY_EDITOR
            return ScriptableObject.CreateInstance<T>();
#else
            return new T();
#endif
        }
        public static void Reclaim(T behavior)
        {
#if UNITY_EDITOR
            behavior.IsReclaimed = true;
#endif
            pool.Push(behavior);
        }
    }
}
