Shader "CSharpLearn/Prototypes/BouncyBallShooter/Bullet"
{
    Properties
    {
        [HDR] _Color("Color", Color) = (0, 8, 10, 1)
        _LifeFactor("Life Factor", Range(0, 1)) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent" "RenderType"="Transparent" }
        Pass
        {
            Blend SrcAlpha One
            ZWrite Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                half4 _Color;
                half _LifeFactor;
            CBUFFER_END
            float4 Vert(float4 positionOS : POSITION) : SV_POSITION
            {
                return TransformObjectToHClip(positionOS.xyz);
            }
            half4 Frag() : SV_Target
            {
                return half4(_Color.rgb, _Color.a * _LifeFactor * _LifeFactor);
            }
            ENDHLSL
        }
    }
}
