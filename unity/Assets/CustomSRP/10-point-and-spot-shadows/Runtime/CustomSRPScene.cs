using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.PointAndSpotShadows
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 3)] public int Presentation;
        public Camera SceneCamera;
        public Light PointLight, SpotLight;
        public Renderer PointMarker, SpotMarker;
        public Renderer[] SurfaceRenderers;
        public CustomRenderPipelineAsset Pipeline { get; private set; }
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher, previousPoint, previousSpot, previousPointMarker, previousSpotMarker;
        float pointIntensity, spotIntensity;
        int[] lightmapIndices;
        LightProbeUsage[] probeUsages;
        MaterialPropertyBlock[] propertyBlocks;
        MaterialPropertyBlock unbakedProperties;

        void OnEnable()
        {
            if (!Application.isPlaying || SceneCamera == null) return;
            previousDefault = GraphicsSettings.defaultRenderPipeline;
            previousQuality = QualitySettings.renderPipeline;
            previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            previousPoint = PointLight != null && PointLight.enabled;
            previousSpot = SpotLight != null && SpotLight.enabled;
            pointIntensity = PointLight != null ? PointLight.intensity : 0f;
            spotIntensity = SpotLight != null ? SpotLight.intensity : 0f;
            previousPointMarker = PointMarker != null && PointMarker.enabled;
            previousSpotMarker = SpotMarker != null && SpotMarker.enabled;
            var source = GraphicsSettings.currentRenderPipeline as CustomRenderPipelineAsset;
            Pipeline = source != null ? Instantiate(source) : ScriptableObject.CreateInstance<CustomRenderPipelineAsset>();
            GraphicsSettings.defaultRenderPipeline = Pipeline;
            QualitySettings.renderPipeline = Pipeline;
            SaveBakedRendering();
            SetPresentation(Presentation);
        }

        void SaveBakedRendering()
        {
            if (SurfaceRenderers == null) return;
            lightmapIndices = new int[SurfaceRenderers.Length];
            probeUsages = new LightProbeUsage[SurfaceRenderers.Length];
            propertyBlocks = new MaterialPropertyBlock[SurfaceRenderers.Length];
            for (int i = 0; i < SurfaceRenderers.Length; i++)
            {
                Renderer surface = SurfaceRenderers[i];
                lightmapIndices[i] = surface.lightmapIndex;
                probeUsages[i] = surface.lightProbeUsage;
                propertyBlocks[i] = new MaterialPropertyBlock();
                surface.GetPropertyBlock(propertyBlocks[i]);
            }
            unbakedProperties = new MaterialPropertyBlock();
            unbakedProperties.CopySHCoefficientArraysFrom(new[] { new SphericalHarmonicsL2() });
            unbakedProperties.CopyProbeOcclusionArrayFrom(new[] { Vector4.one });
        }

        void SetBakedRendering(bool enabled)
        {
            if (propertyBlocks == null) return;
            for (int i = 0; i < SurfaceRenderers.Length; i++)
            {
                Renderer surface = SurfaceRenderers[i];
                if (surface == null) continue;
                surface.lightmapIndex = enabled ? lightmapIndices[i] : -1;
                surface.lightProbeUsage = enabled ? probeUsages[i] : LightProbeUsage.CustomProvided;
                surface.SetPropertyBlock(enabled ? propertyBlocks[i] : unbakedProperties);
            }
        }

        public void SetPresentation(int mode)
        {
            Presentation = mode;
            if (PointLight != null) PointLight.enabled = mode != 2;
            if (SpotLight != null) SpotLight.enabled = mode != 1;
            if (PointMarker != null) PointMarker.enabled = mode != 2;
            if (SpotMarker != null) SpotMarker.enabled = mode != 1;
            if (Pipeline != null)
            {
                Pipeline.UseLightsPerObject = mode != 3;
                if (PointLight != null) PointLight.intensity = pointIntensity * (mode == 1 ? 4f : 1f);
                if (SpotLight != null) SpotLight.intensity = spotIntensity * (mode == 2 ? 16f : 1f);
            }
            // 保存した光を外し、比較する光が届く場所を見分けやすくします。
            SetBakedRendering(mode != 1 && mode != 2);
        }

        void OnDisable()
        {
            if (Pipeline == null) return;
            SetBakedRendering(true);
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            if (PointLight != null)
            {
                PointLight.enabled = previousPoint;
                PointLight.intensity = pointIntensity;
            }
            if (SpotLight != null)
            {
                SpotLight.enabled = previousSpot;
                SpotLight.intensity = spotIntensity;
            }
            if (PointMarker != null) PointMarker.enabled = previousPointMarker;
            if (SpotMarker != null) SpotMarker.enabled = previousSpotMarker;
            Destroy(Pipeline);
            Pipeline = null;
        }
    }
}
