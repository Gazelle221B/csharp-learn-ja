using UnityEngine;

namespace CSharpLearn.GamePatterns.UpdateMethod
{
    // ロケットのすぐ下に付いていく煙です。
    // ロケットと煙の Update のどちらが先に呼ばれるかは決まっていません。そこで煙は LateUpdate を使います。
    // LateUpdate は、そのフレームの全員の Update が終わった後に呼ばれるので、動いた後のロケットを読めます。
    public sealed class Smoke : MonoBehaviour
    {
        public Transform Target { get; set; }
        public float Gap { get; set; } = 0.45f;

        void LateUpdate()
        {
            if (Target == null)
            {
                // ロケットが火花に分かれて消えたら、煙も消えます。
                Destroy(gameObject);
                return;
            }
            transform.localPosition = Target.localPosition + Vector3.down * Gap;
        }
    }
}
