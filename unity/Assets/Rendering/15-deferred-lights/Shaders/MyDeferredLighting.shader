// Adapted from Jasper Flick, Catlike Coding Rendering 15. Code license: MIT-0.
// G バッファから、主光源（Directional Light）の光と影を画素ごとに計算します。MyDeferredLightsFeature が使います。
Shader "Hidden/Rendering/15 My Deferred Lighting"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZTest Always
        ZWrite Off
        Cull Off

        Pass
        {
            Name "My Deferred Lighting"

            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            // 影のキーワードは、URP が影の段階で全体に付けます（URP の StencilDeferred.shader と同じ並び）。
            #pragma multi_compile_fragment _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            // 画面いっぱいの三角形を描く頂点のプログラム（Vert）と、_BlitTexture です。
            #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
            // G バッファを読む UnpackGBuffers と、材質の値に戻す GBufferDataToBRDFData です。深度は _CameraDepthTexture から読みます。
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferInput.hlsl"
            // GetMainLight、MainLightShadow、LightingPhysicallyBased です。
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            float _Mode;

            half4 Frag(Varyings input) : SV_Target
            {
                uint2 pixel = uint2(input.positionCS.xy);
                // G バッファを書いた直後の色（光源から直接来ない光と発光）です。ここに主光源の光を足します。
                half3 indirect = LOAD_TEXTURE2D_X(_BlitTexture, pixel).rgb;
                GBufferData gBuffer = UnpackGBuffers(pixel);
                // 何も描かれていない所（深度が一番奥のまま）は、光を足しません。
                if (gBuffer.depth == UNITY_RAW_FAR_CLIP_VALUE) return half4(indirect, 1);

                // 画面の位置（0〜1）と深度から、その画素に写っている物の世界の位置を作り直します。
                float2 uv = GetNormalizedScreenSpaceUV(input.positionCS);
                float3 positionWS = ComputeWorldSpacePosition(uv, gBuffer.depth, UNITY_MATRIX_I_VP);
                int mode = (int)_Mode;
                if (mode == 3) return half4(saturate(positionWS / 8.0 + 0.5), 1);

                Light light = GetMainLight();
                // Forward では物ごとに入る値です。画面全体を描くこのパスでは 1 にします（URP の Deferred と同じ）。
                light.distanceAttenuation = 1.0;
                bool receiveShadowsOff = (gBuffer.materialFlags & kMaterialFlagReceiveShadowsOff) != 0;
                if (mode == 1 && !receiveShadowsOff)
                {
                    float4 shadowCoord = TransformWorldToShadowCoord(positionWS);
                    light.shadowAttenuation = MainLightShadow(shadowCoord, positionWS, half4(1, 1, 1, 1), _MainLightOcclusionProbes);
                }
                else
                {
                    light.shadowAttenuation = 1.0;
                }

                BRDFData brdf = GBufferDataToBRDFData(gBuffer);
                bool specularOff = (gBuffer.materialFlags & kMaterialFlagSpecularHighlightsOff) != 0;
                half3 direct = LightingPhysicallyBased(brdf, light, gBuffer.normalWS, GetWorldSpaceNormalizeViewDir(positionWS), specularOff);
                return half4(indirect + direct, 1);
            }
            ENDHLSL
        }
    }
}
