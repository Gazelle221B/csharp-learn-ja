using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.DirectionalLights.Editor
{
    public sealed class CustomShaderGUI : ShaderGUI
    {
        public override void OnGUI(MaterialEditor editor, MaterialProperty[] properties)
        {
            base.OnGUI(editor, properties);
            if (GUILayout.Button("Opaque")) Apply(editor, RenderQueue.Geometry, BlendMode.One, BlendMode.Zero, true, false, false);
            if (GUILayout.Button("Clip")) Apply(editor, RenderQueue.AlphaTest, BlendMode.One, BlendMode.Zero, true, true, false);
            if (GUILayout.Button("Fade")) Apply(editor, RenderQueue.Transparent, BlendMode.SrcAlpha, BlendMode.OneMinusSrcAlpha, false, false, false);
            if (GUILayout.Button("Transparent")) Apply(editor, RenderQueue.Transparent, BlendMode.One, BlendMode.OneMinusSrcAlpha, false, false, true);
        }

        static void Apply(MaterialEditor editor, RenderQueue queue, BlendMode source, BlendMode destination,
            bool writeDepth, bool clipping, bool premultiply)
        {
            editor.RegisterPropertyChangeUndo("Surface preset");
            foreach (Material material in editor.targets)
            {
                material.renderQueue = (int)queue;
                material.SetFloat("_SrcBlend", (float)source);
                material.SetFloat("_DstBlend", (float)destination);
                material.SetFloat("_ZWrite", writeDepth ? 1 : 0);
                material.SetFloat("_Clipping", clipping ? 1 : 0);
                CoreUtils.SetKeyword(material, "_CLIPPING", clipping);
                material.SetFloat("_PremultiplyAlpha", premultiply ? 1 : 0);
                CoreUtils.SetKeyword(material, "_PREMULTIPLY_ALPHA", premultiply);
            }
        }
    }
}
