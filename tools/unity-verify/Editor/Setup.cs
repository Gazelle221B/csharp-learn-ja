using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace UnityVerify
{
    public static class Setup
    {
        private const string AssetFolder = "Assets/UnityVerify/Generated";

        public static void Configure()
        {
            if (!AssetDatabase.IsValidFolder(AssetFolder))
            {
                AssetDatabase.CreateFolder("Assets/UnityVerify", "Generated");
            }

            var forward = CreateRenderer("Forward");
            // 水面を重ねる前に不透明な物の深度を読めるようにします。
            forward.copyDepthMode = CopyDepthMode.AfterOpaques;
            EditorUtility.SetDirty(forward);
            var screenShadows = CreateRenderer("ScreenShadowVerification");
            screenShadows.intermediateTextureMode = IntermediateTextureMode.Always;
            screenShadows.copyDepthMode = CopyDepthMode.ForcePrepass;
            ScreenShadowResolve feature;
            EditorUtility.SetDirty(screenShadows);
            if (screenShadows.rendererFeatures.Count == 0)
            {
                feature = ScriptableObject.CreateInstance<ScreenShadowResolve>();
                feature.name = "検証用 Screen Space Shadows";
                AssetDatabase.AddObjectToAsset(feature, screenShadows);
                screenShadows.rendererFeatures.Add(feature);
            }
            else
            {
                feature = (ScreenShadowResolve)screenShadows.rendererFeatures[0];
            }
            feature.SetActive(true);
            EditorUtility.SetDirty(feature);
            screenShadows.SetDirty();

            const string pipelinePath = AssetFolder + "/VerifyPipeline.asset";
            var pipeline = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(pipelinePath);
            if (pipeline == null)
            {
                pipeline = UniversalRenderPipelineAsset.Create(forward);
                AssetDatabase.CreateAsset(pipeline, pipelinePath);
            }

            pipeline.shadowDistance = 30f;
            pipeline.shadowCascadeCount = 1;
            pipeline.mainLightShadowmapResolution = 2048;
            pipeline.supportsHDR = false;
            pipeline.msaaSampleCount = 1;
            pipeline.useSRPBatcher = true;

            using var serializedPipeline = new SerializedObject(pipeline);
            var renderers = serializedPipeline.FindProperty("m_RendererDataList");
            renderers.arraySize = 2;
            renderers.GetArrayElementAtIndex(0).objectReferenceValue = forward;
            renderers.GetArrayElementAtIndex(1).objectReferenceValue = screenShadows;
            serializedPipeline.FindProperty("m_MainLightShadowsSupported").boolValue = true;
            // Flow の水面は深度と背景色を同じ画素にそろえて読みます。
            serializedPipeline.FindProperty("m_OpaqueDownsampling").intValue = (int)Downsampling.None;
            serializedPipeline.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(pipeline);

            GraphicsSettings.defaultRenderPipeline = pipeline;
            QualitySettings.renderPipeline = pipeline;
            RenderingBakedScenes.Configure();
            ObjectManagementTestScenes.Configure();
            AssetDatabase.SaveAssets();
        }

        private static UniversalRendererData CreateRenderer(string name)
        {
            var path = $"{AssetFolder}/{name}.asset";
            var renderer = AssetDatabase.LoadAssetAtPath<UniversalRendererData>(path);
            if (renderer == null)
            {
                renderer = ScriptableObject.CreateInstance<UniversalRendererData>();
                AssetDatabase.CreateAsset(renderer, path);
                ResourceReloader.ReloadAllNullIn(renderer, UniversalRenderPipelineAsset.packagePath);
                EditorUtility.SetDirty(renderer);
            }

            return renderer;
        }
    }
}
