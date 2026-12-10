// Adapted from Jasper Flick, Catlike Coding Rendering 1. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.Matrices
{
    public abstract class Transformation : MonoBehaviour
    {
        // 変換は 4×4 行列 1 枚で表します。派生クラスは行列の中身だけを決めます。
        public abstract Matrix4x4 Matrix { get; }

        // MultiplyPoint は点を (x, y, z, 1) として掛け、最後に w で割ります。
        public Vector3 Apply(Vector3 point) => Matrix.MultiplyPoint(point);

        // OnEnable があると Inspector にチェックボックスが出て、変換を 1 つずつ止められます。
        protected virtual void OnEnable() { }
    }
}
