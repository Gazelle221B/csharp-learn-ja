using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson10
{
    public sealed class RotatingObject : PersistableObject
    {
        [SerializeField] private Vector3 angularVelocity;

        public void Step(float deltaTime) => transform.Rotate(angularVelocity * deltaTime);

        private void FixedUpdate() => Step(Time.deltaTime);
    }
}
