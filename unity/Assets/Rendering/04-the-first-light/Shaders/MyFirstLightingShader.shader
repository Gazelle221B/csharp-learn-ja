// Adapted from Jasper Flick, Catlike Coding Rendering 4. Code license: MIT-0.
Shader "Custom/Rendering/04 My First Lighting Shader"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        // [Gamma] を付けると、Linear の色空間では値がリニアへ変換されてから届きます。
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.5
        [KeywordEnum(PBR, BlinnPhong, Diffuse, Normals)] _ShadingMode ("Shading Mode", Float) = 0
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            HLSLPROGRAM
            #pragma vertex MyVertexProgram
            #pragma fragment MyFragmentProgram
            #pragma shader_feature_local _SHADINGMODE_PBR _SHADINGMODE_BLINNPHONG _SHADINGMODE_DIFFUSE _SHADINGMODE_NORMALS

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);

            CBUFFER_START(UnityPerMaterial)
                half4 _Tint;
                float4 _MainTex_ST;
                half _Metallic;
                half _Smoothness;
                float _ShadingMode;
            CBUFFER_END

            struct VertexData
            {
                float4 position : POSITION;
                float3 normal : NORMAL;
                float2 uv : TEXCOORD0;
            };

            struct Interpolators
            {
                float4 position : SV_POSITION;
                float2 uv : TEXCOORD0;
                float3 normal : TEXCOORD1;
                float3 worldPosition : TEXCOORD2;
            };

            Interpolators MyVertexProgram(VertexData v)
            {
                Interpolators i;
                i.position = TransformObjectToHClip(v.position.xyz);
                i.worldPosition = TransformObjectToWorld(v.position.xyz);
                // 法線には「逆行列の転置」を掛けます。非一様な拡大縮小でも面に垂直なままです。
                i.normal = TransformObjectToWorldNormal(v.normal);
                i.uv = TRANSFORM_TEX(v.uv, _MainTex);
                return i;
            }

            half4 MyFragmentProgram(Interpolators i) : SV_TARGET
            {
                // 三角形の中で混ざった法線は長さが 1 より短くなるので、画素ごとに長さを 1 に戻します。
                float3 normal = normalize(i.normal);

                #if defined(_SHADINGMODE_NORMALS)
                    // −1〜1 の向きを 0〜1 の色にずらします。
                    return half4(normal * 0.5 + 0.5, 1);
                #else
                    Light light = GetMainLight();
                    float3 lightDir = light.direction;
                    float3 viewDir = GetWorldSpaceNormalizeViewDir(i.worldPosition);
                    half3 albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv).rgb * _Tint.rgb;
                    half NdotL = saturate(dot(normal, lightDir));

                    #if defined(_SHADINGMODE_DIFFUSE)
                        // ランバートの余弦則：光に正対するほど明るく、裏側は 0。
                        return half4(albedo * light.color * NdotL, 1);
                    #elif defined(_SHADINGMODE_BLINNPHONG)
                        // 金属度で拡散と鏡面の配分を決めます（Built-in の DiffuseAndSpecularFromMetallic と同じ考え）。
                        half3 specularTint = lerp(kDielectricSpec.rgb, albedo, _Metallic);
                        half oneMinusReflectivity = OneMinusReflectivityMetallic(_Metallic);
                        half3 diffuse = albedo * oneMinusReflectivity * light.color * NdotL;
                        // ハーフベクトル：光の向きと視線の向きのちょうど間の向きです。
                        float3 halfVector = SafeNormalize(lightDir + viewDir);
                        half exponent = 1 + _Smoothness * 100;
                        half highlight = NdotL > 0 ? pow(saturate(dot(normal, halfVector)), exponent) : 0;
                        half3 specular = specularTint * light.color * highlight;
                        return half4(diffuse + specular, 1);
                    #else
                        // URP の物理ベースの材質（Lit と同じ BRDF）。ここでは平行光 1 つだけを計算します。
                        SurfaceData surface = (SurfaceData)0;
                        surface.albedo = albedo;
                        surface.metallic = _Metallic;
                        surface.smoothness = _Smoothness;
                        surface.occlusion = 1;
                        surface.alpha = 1;
                        BRDFData brdfData;
                        InitializeBRDFData(surface, brdfData);
                        return half4(LightingPhysicallyBased(brdfData, light, normal, viewDir), 1);
                    #endif
                #endif
            }
            ENDHLSL
        }
    }
}
