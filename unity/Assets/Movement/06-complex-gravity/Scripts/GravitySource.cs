using UnityEngine;

namespace CSharpLearn.Movement
{
    public class GravitySource : MonoBehaviour
    {
        protected virtual void OnEnable() => ComplexGravity.Register(this);
        protected virtual void OnDisable() => ComplexGravity.Unregister(this);
        public virtual Vector3 GetGravity(Vector3 position) => Physics.gravity;
    }
}
