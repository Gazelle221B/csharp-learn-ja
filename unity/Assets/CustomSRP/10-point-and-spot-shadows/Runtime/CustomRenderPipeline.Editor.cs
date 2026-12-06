using UnityEngine;
#if UNITY_EDITOR
using Unity.Collections;
using UnityEngine.Experimental.GlobalIllumination;
using LightType = UnityEngine.LightType;
#endif

namespace CSharpLearn.CustomSRP.PointAndSpotShadows
{
    public sealed partial class CustomRenderPipeline
    {
#if UNITY_EDITOR
        Lightmapping.RequestLightsDelegate previousLightsDelegate;
        void InitializeForEditor()
        {
            previousLightsDelegate = Lightmapping.GetDelegate();
            Lightmapping.SetDelegate(RequestLights);
        }

        void DisposeForEditor() => Lightmapping.SetDelegate(previousLightsDelegate);

        public static void RequestLights(Light[] lights, NativeArray<LightDataGI> output)
        {
            for (int i = 0; i < lights.Length; i++)
            {
                Light light = lights[i];
                var data = new LightDataGI();
                switch (light.type)
                {
                    case LightType.Directional:
                        var directional = new DirectionalLight();
                        LightmapperUtils.Extract(light, ref directional);
                        data.Init(ref directional);
                        break;
                    case LightType.Point:
                        var point = new PointLight();
                        LightmapperUtils.Extract(light, ref point);
                        data.Init(ref point);
                        break;
                    case LightType.Spot:
                        var spot = new SpotLight();
                        LightmapperUtils.Extract(light, ref spot);
                        spot.innerConeAngle = light.innerSpotAngle * Mathf.Deg2Rad;
                        spot.angularFalloff = AngularFalloffType.AnalyticAndInnerAngle;
                        data.Init(ref spot);
                        break;
                    case LightType.Rectangle:
                        var rectangle = new RectangleLight();
                        LightmapperUtils.Extract(light, ref rectangle);
                        rectangle.mode = LightMode.Baked;
                        data.Init(ref rectangle);
                        break;
                    default:
                        data.InitNoBake(light.GetEntityId());
                        break;
                }
                data.falloff = FalloffType.InverseSquared;
                output[i] = data;
            }
        }
#else
        void InitializeForEditor() { }
        void DisposeForEditor() { }
#endif
    }
}
