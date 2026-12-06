#ifndef CSHARP_LEARN_HEX_CELL_DATA
#define CSHARP_LEARN_HEX_CELL_DATA
TEXTURE2D(_HexCellData);
SAMPLER(sampler_HexCellData);
float4 _HexCellData_TexelSize;
float _HexMapEditMode;
float4 _BackgroundColor;
float _HexWrapWidth;
#define HEX_TILING_SCALE (0.866025404 / (5.0 * 2.0 * 10.0))
// An integer number of repeats makes relocating a column invisible.
float WrapTextureScale(float scale)
{
    return _HexWrapWidth > 0 ? max(1.0, round(_HexWrapWidth * scale)) / _HexWrapWidth : scale;
}
float2 WrapTextureUV(float2 worldXZ, float previousScale, float repeats)
{
    float scale = _HexWrapWidth > 0 ? repeats * HEX_TILING_SCALE : previousScale;
    return worldXZ * float2(WrapTextureScale(scale), scale);
}
float4 GetCellData(float index)
{
    // Half a cell keeps rounding from moving column 0 to the previous row.
    float row = floor((index + 0.5) * _HexCellData_TexelSize.x);
    float2 uv = float2(index - row * _HexCellData_TexelSize.z + 0.5, row + 0.5) * _HexCellData_TexelSize.xy;
    float4 data = SAMPLE_TEXTURE2D_LOD(_HexCellData, sampler_HexCellData, uv, 0);
    data.rg = lerp(data.rg, 1, _HexMapEditMode);
    return data;
}
half GetCellVisibility(float3 indices, half3 weights)
{
    half3 visibility = half3(GetCellData(indices.x).r, GetCellData(indices.y).r, GetCellData(indices.z).r);
    return lerp(0.25, 1.0, dot(visibility, weights));
}
half GetCellExploration(float3 indices, half3 weights)
{
    half3 explored = half3(GetCellData(indices.x).g, GetCellData(indices.y).g, GetCellData(indices.z).g);
    return dot(explored, weights);
}
#endif
