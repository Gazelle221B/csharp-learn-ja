using UnityEditor;
using UnityEngine;

namespace CSharpLearn.CustomSRP.MultipleCameras.Editor
{
    [CanEditMultipleObjects]
    [CustomEditorForRenderPipeline(typeof(Light), typeof(CustomRenderPipelineAsset))]
    public sealed class CustomLightEditor : LightEditor
    {
        public override void OnInspectorGUI()
        {
            base.OnInspectorGUI();
            if (((Light)target).cullingMask != -1)
                EditorGUILayout.HelpBox("Use Rendering Layer Mask to select illuminated objects. Culling Mask controls shadow casters.", MessageType.Warning);
            if (!settings.lightType.hasMultipleDifferentValues &&
                (LightType)settings.lightType.enumValueIndex == LightType.Spot)
            {
                settings.DrawInnerAndOuterSpotAngle();
                settings.ApplyModifiedProperties();
            }
        }
    }
}
