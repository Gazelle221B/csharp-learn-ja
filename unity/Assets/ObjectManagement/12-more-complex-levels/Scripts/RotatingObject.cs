using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public sealed class RotatingObject : GameLevelObject
    {
        [SerializeField] private Vector3 angularVelocity;

        public override void GameUpdate(float deltaTime) =>
            transform.Rotate(angularVelocity * deltaTime);
    }
}
