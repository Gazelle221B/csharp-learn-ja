using UnityEngine;
using UnityEngine.UI;

namespace CSharpLearn.HexMap.AnimatingMovement
{
    // A uGUI mesh makes the full outline visible even where terrain rises above it.
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class HexSearchHighlight : MaskableGraphic
    {
        public Vector2[] Corners { get; } = new Vector2[6];

        protected override void OnPopulateMesh(VertexHelper mesh)
        {
            mesh.Clear();
            if (color.a == 0) return;
            DrawStroke(mesh, 7, new Color(0.02f, 0.03f, 0.05f, color.a));
            DrawStroke(mesh, 3.5f, color);
        }

        void DrawStroke(VertexHelper mesh, float width, Color tint)
        {
            for (int corner = 0; corner < 6; corner++)
            {
                Vector2 a = Corners[corner];
                Vector2 b = Corners[(corner + 1) % 6];
                Vector2 direction = (b - a).normalized;
                Vector2 offset = new Vector2(-direction.y, direction.x) * width * 0.5f;
                int index = mesh.currentVertCount;
                mesh.AddVert(a - offset, tint, Vector2.zero);
                mesh.AddVert(a + offset, tint, Vector2.zero);
                mesh.AddVert(b + offset, tint, Vector2.zero);
                mesh.AddVert(b - offset, tint, Vector2.zero);
                mesh.AddTriangle(index, index + 1, index + 2);
                mesh.AddTriangle(index, index + 2, index + 3);
            }
        }
    }
}
