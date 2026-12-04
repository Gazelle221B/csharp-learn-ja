using UnityEngine;

namespace CSharpLearn.Movement
{
    public class ComplexGravitySphere : GravitySphere
    {
        protected override Vector3 GetGravity(Vector3 position, out Vector3 up)
        {
            return ComplexGravity.GetGravity(position, out up);
        }
    }
}
