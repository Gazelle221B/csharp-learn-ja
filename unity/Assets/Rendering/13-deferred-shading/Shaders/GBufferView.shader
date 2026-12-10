// Adapted from Jasper Flick, Catlike Coding Rendering 13. Code license: MIT-0.
// G バッファの1枚を画面いっぱいに描きます。GBufferViewFeature が使います。
Shader "Hidden/Rendering/13 GBuffer View"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZTest Always
        ZWrite Off
        Cull Off

        Pass
        {
            Name "GBuffer View"

            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            // 画面いっぱいの三角形を描く頂点のプログラム（Vert）と、_BlitTexture です。
            #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
            // _GBuffer0〜2 の宣言と、法線を元に戻す UnpackGBufferNormal です。
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferInput.hlsl"

            float _Channel;

            half4 Frag(Varyings input) : SV_Target
            {
                // G バッファは画面と同じ大きさなので、画素の番号でそのまま読みます。
                uint2 pixel = uint2(input.positionCS.xy);
                half4 gBuffer0 = LOAD_TEXTURE2D_X(_GBuffer0, pixel);
                half4 gBuffer1 = LOAD_TEXTURE2D_X(_GBuffer1, pixel);
                half4 gBuffer2 = LOAD_TEXTURE2D_X(_GBuffer2, pixel);
                int channel = (int)_Channel;
                half3 color;
                if (channel == 1) color = gBuffer0.rgb;
                else if (channel == 2) color = gBuffer1.rrr;
                else if (channel == 3) color = gBuffer1.aaa;
                // 法線は −1〜1 なので、0〜1 に直して色にします（右向き +X が赤、上向き +Y が緑、手前 −Z は青が少ない）。
                else if (channel == 4) color = UnpackGBufferNormal(gBuffer2.rgb) * 0.5 + 0.5;
                else if (channel == 5) color = gBuffer2.aaa;
                else color = SAMPLE_TEXTURE2D_X_LOD(_BlitTexture, sampler_PointClamp, input.texcoord, 0).rgb;
                return half4(color, 1);
            }
            ENDHLSL
        }
    }
}
