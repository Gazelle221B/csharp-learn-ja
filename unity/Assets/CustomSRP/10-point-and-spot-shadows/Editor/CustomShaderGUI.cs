using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.PointAndSpotShadows.Editor
{
    public sealed class CustomShaderGUI : ShaderGUI
    {
        public override void OnGUI(MaterialEditor editor, MaterialProperty[] properties)
        {
            EditorGUI.BeginChangeCheck();
            base.OnGUI(editor, properties);
            editor.LightmapEmissionProperty();
            if (EditorGUI.EndChangeCheck())
                foreach (Material material in editor.targets) SynchronizeLightmapping(material);
            foreach (Material material in editor.targets)
                if (material.HasProperty("_Shadows"))
                    material.SetShaderPassEnabled("ShadowCaster", material.GetFloat("_Shadows") < 3f);
            if (GUILayout.Button("Opaque")) Apply(editor, RenderQueue.Geometry, BlendMode.One, BlendMode.Zero, true, false, false);
            if (GUILayout.Button("Clip")) Apply(editor, RenderQueue.AlphaTest, BlendMode.One, BlendMode.Zero, true, true, false);
            if (GUILayout.Button("Fade")) Apply(editor, RenderQueue.Transparent, BlendMode.SrcAlpha, BlendMode.OneMinusSrcAlpha, false, false, false);
            if (GUILayout.Button("Transparent")) Apply(editor, RenderQueue.Transparent, BlendMode.One, BlendMode.OneMinusSrcAlpha, false, false, true);
        }

        public static void SynchronizeLightmapping(Material material)
        {
            material.SetTexture("_MainTex", material.GetTexture("_BaseMap"));
            material.SetTextureScale("_MainTex", material.GetTextureScale("_BaseMap"));
            material.SetTextureOffset("_MainTex", material.GetTextureOffset("_BaseMap"));
            material.SetColor("_Color", material.GetColor("_BaseColor"));
            material.globalIlluminationFlags &= ~MaterialGlobalIlluminationFlags.EmissiveIsBlack;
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
                if (material.HasProperty("_Shadows"))
                {
                    material.SetFloat("_Shadows", clipping ? 1f : 0f);
                    CoreUtils.SetKeyword(material, "_SHADOWS_CLIP", clipping);
                    CoreUtils.SetKeyword(material, "_SHADOWS_DITHER", false);
                    material.SetShaderPassEnabled("ShadowCaster", true);
                }
                material.SetFloat("_PremultiplyAlpha", premultiply ? 1 : 0);
                CoreUtils.SetKeyword(material, "_PREMULTIPLY_ALPHA", premultiply);
                SynchronizeLightmapping(material);
            }
        }
    }
}
