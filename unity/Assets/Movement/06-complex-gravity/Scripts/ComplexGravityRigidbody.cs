using UnityEngine;

namespace CSharpLearn.Movement
{
    public class ComplexGravityRigidbody : CustomGravityRigidbody
    {
        protected override Vector3 GetGravity(Vector3 position) => ComplexGravity.GetGravity(position);
    }
}
