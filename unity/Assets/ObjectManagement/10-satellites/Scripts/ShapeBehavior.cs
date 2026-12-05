using UnityEngine;
namespace CSharpLearn.ObjectManagement.Lesson10
{
    public abstract class ShapeBehavior
#if UNITY_EDITOR
        : ScriptableObject
#endif
    {
        public abstract ShapeBehaviorType BehaviorType { get; }
        public abstract bool GameUpdate(Shape shape, float deltaTime);
        public abstract void Save(GameDataWriter writer);
        public abstract void Load(GameDataReader reader);
        public abstract void Recycle();
        public virtual void ResolveShapeInstances() { }
#if UNITY_EDITOR
        [SerializeField] private bool isReclaimed;
        public bool IsReclaimed { get => isReclaimed; set => isReclaimed = value; }
        private void OnEnable()
        {
            if (IsReclaimed) Recycle();
        }
#endif
    }
}
