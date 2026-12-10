// Adapted from Jasper Flick, Catlike Coding Rendering 3. Code license: MIT-0.
Shader "Custom/Rendering/03 Textured With Detail"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Texture", 2D) = "white" {}
        _DetailTex ("Detail Texture", 2D) = "gray" {}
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

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            // URP の Core.hlsl には unity_ColorSpaceDouble がないので、Built-in の UnityCG.cginc と同じ値を定義します。
            // Gamma では 2。Linear では sRGB の 0.5 がリニアの約 0.2176 になるので、その逆数の約 4.59479 です。
            #ifndef unity_ColorSpaceDouble
                #if defined(UNITY_COLORSPACE_GAMMA)
                    #define unity_ColorSpaceDouble half4(2.0, 2.0, 2.0, 2.0)
                #else
                    #define unity_ColorSpaceDouble half4(4.59479380, 4.59479380, 4.59479380, 2.0)
                #endif
            #endif

            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            TEXTURE2D(_DetailTex);
            SAMPLER(sampler_DetailTex);

            CBUFFER_START(UnityPerMaterial)
                half4 _Tint;
                float4 _MainTex_ST;
                float4 _DetailTex_ST;
            CBUFFER_END

            struct VertexData
            {
                float4 position : POSITION;
                float2 uv : TEXCOORD0;
            };

            struct Interpolators
            {
                float4 position : SV_POSITION;
                // xy は元の画像の UV、zw は細部の画像の UV です。2 組を 1 つの float4 にまとめます。
                float4 uv : TEXCOORD0;
            };

            Interpolators MyVertexProgram(VertexData v)
            {
                Interpolators i;
                i.position = TransformObjectToHClip(v.position.xyz);
                i.uv.xy = TRANSFORM_TEX(v.uv, _MainTex);
                i.uv.zw = TRANSFORM_TEX(v.uv, _DetailTex);
                return i;
            }

            half4 MyFragmentProgram(Interpolators i) : SV_TARGET
            {
                half4 color = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv.xy) * _Tint;
                // 細部の 0.5 が「変えない」になるように、色空間に合わせた 2 倍相当の数を掛けます。
                color.rgb *= SAMPLE_TEXTURE2D(_DetailTex, sampler_DetailTex, i.uv.zw).rgb * unity_ColorSpaceDouble.rgb;
                return color;
            }
            ENDHLSL
        }
    }
}
