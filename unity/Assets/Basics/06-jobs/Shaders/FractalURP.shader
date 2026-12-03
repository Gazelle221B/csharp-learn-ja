// URP 向けの手書き HLSL シェーダー。
// 各インスタンスの 3x4 変換行列を StructuredBuffer から読み、深さで明るさを変える。
Shader "Basics/Jobs/Fractal"
{
    Properties
    {
        _BaseColor ("Base Color", Color) = (1, 1, 1, 1)
    }

    SubShader
    {
        Tags
        {
            "RenderType" = "Opaque"
            "RenderPipeline" = "UniversalPipeline"
            "Queue" = "Geometry"
        }

        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

        CBUFFER_START(UnityPerMaterial)
            float4 _BaseColor;
        CBUFFER_END

        #if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED)
            // C# の float3x4 は、列ごとに float3 を 4 つ並べたメモリ配置。
            // 行列型の詰め方に頼らず、構造体で読む
            struct FractalMatrix
            {
                float3 c0, c1, c2, c3;
            };
            StructuredBuffer<FractalMatrix> _Matrices;
        #endif

        void ConfigureProcedural ()
        {
        #if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED)
            FractalMatrix m = _Matrices[unity_InstanceID];

            // 列 c0, c1, c2 が回転とスケール、c3 が位置
            unity_ObjectToWorld = float4x4(
                float4(m.c0.x, m.c1.x, m.c2.x, m.c3.x),
                float4(m.c0.y, m.c1.y, m.c2.y, m.c3.y),
                float4(m.c0.z, m.c1.z, m.c2.z, m.c3.z),
                float4(0.0, 0.0, 0.0, 1.0)
            );

            // 回転 + 一様スケールの逆行列: 3x3 部分は「転置 / スケールの 2 乗」
            float3x3 r = float3x3(m.c0, m.c1, m.c2); // 各行が c0, c1, c2 (= 転置した 3x3)
            float s2 = dot(m.c0, m.c0);
            r /= s2;
            float3 t = mul(r, m.c3);
            unity_WorldToObject = float4x4(
                float4(r._m00_m01_m02, -t.x),
                float4(r._m10_m11_m12, -t.y),
                float4(r._m20_m21_m22, -t.z),
                float4(0.0, 0.0, 0.0, 1.0)
            );
        #endif
        }
        ENDHLSL

        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }

            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling procedural:ConfigureProcedural
            #pragma editor_sync_compilation
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            struct Attributes
            {
                float4 positionOS : POSITION;
                float3 normalOS : NORMAL;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float3 normalWS : TEXCOORD1;
            };

            Varyings vert (Attributes input)
            {
                Varyings output;
                UNITY_SETUP_INSTANCE_ID(input);
                output.positionWS = TransformObjectToWorld(input.positionOS.xyz);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                return output;
            }

            half4 frag (Varyings input) : SV_Target
            {
                float3 normalWS = normalize(input.normalWS);
                Light mainLight = GetMainLight(TransformWorldToShadowCoord(input.positionWS));
                half3 diffuse = mainLight.color * mainLight.shadowAttenuation *
                    saturate(dot(normalWS, mainLight.direction));
                half3 ambient = SampleSH(normalWS);
                return half4(_BaseColor.rgb * (diffuse + ambient), 1.0);
            }
            ENDHLSL
        }

        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }

            ZWrite On
            ZTest LEqual
            ColorMask 0

            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling procedural:ConfigureProcedural
            #pragma editor_sync_compilation
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            float3 _LightDirection;
            float3 _LightPosition;

            struct Attributes
            {
                float4 positionOS : POSITION;
                float3 normalOS : NORMAL;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Varyings
            {
                float4 positionCS : SV_POSITION;
            };

            Varyings vert (Attributes input)
            {
                Varyings output;
                UNITY_SETUP_INSTANCE_ID(input);
                float3 positionWS = TransformObjectToWorld(input.positionOS.xyz);
                float3 normalWS = TransformObjectToWorldNormal(input.normalOS);
            #if _CASTING_PUNCTUAL_LIGHT_SHADOW
                float3 lightDirectionWS = normalize(_LightPosition - positionWS);
            #else
                float3 lightDirectionWS = _LightDirection;
            #endif
                float4 positionCS = TransformWorldToHClip(
                    ApplyShadowBias(positionWS, normalWS, lightDirectionWS)
                );
            #if UNITY_REVERSED_Z
                positionCS.z = min(positionCS.z, UNITY_NEAR_CLIP_VALUE * positionCS.w);
            #else
                positionCS.z = max(positionCS.z, UNITY_NEAR_CLIP_VALUE * positionCS.w);
            #endif
                output.positionCS = positionCS;
                return output;
            }

            half4 frag (Varyings input) : SV_Target
            {
                return 0;
            }
            ENDHLSL
        }
    }
}
