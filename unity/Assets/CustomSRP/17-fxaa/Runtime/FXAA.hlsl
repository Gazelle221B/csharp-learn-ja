float4 _FXAAConfig;

float4 SampleFXAA(float2 uv)
{
    return SAMPLE_TEXTURE2D_LOD(_PostFXSource, sampler_linear_clamp, uv, 0);
}

float ReadLuma(float2 uv)
{
    float4 color = SampleFXAA(uv);
    return _FXAALumaInAlpha > 0.5 ? color.a : color.g;
}

struct Neighborhood
{
    float m, n, e, s, w, ne, se, sw, nw;
    float highest, range;
};

Neighborhood ReadNeighborhood(float2 uv, float2 texel, float middle)
{
    Neighborhood l;
    l.m = middle;
    l.n = ReadLuma(uv + float2(0, texel.y));
    l.e = ReadLuma(uv + float2(texel.x, 0));
    l.s = ReadLuma(uv - float2(0, texel.y));
    l.w = ReadLuma(uv - float2(texel.x, 0));
    l.highest = max(l.m, max(max(l.n, l.s), max(l.e, l.w)));
    l.range = l.highest - min(l.m, min(min(l.n, l.s), min(l.e, l.w)));
    l.ne = l.se = l.sw = l.nw = 0.0;
    return l;
}

float SubpixelBlend(Neighborhood l)
{
    float average = (2.0 * (l.n + l.e + l.s + l.w) + l.ne + l.se + l.sw + l.nw) / 12.0;
    float amount = smoothstep(0.0, 1.0, abs(average - l.m) / l.range);
    return amount * amount * _FXAAConfig.z;
}

bool IsHorizontal(Neighborhood l)
{
    float horizontal = 2.0 * abs(l.n + l.s - 2.0 * l.m)
        + abs(l.ne + l.se - 2.0 * l.e) + abs(l.nw + l.sw - 2.0 * l.w);
    float vertical = 2.0 * abs(l.e + l.w - 2.0 * l.m)
        + abs(l.ne + l.nw - 2.0 * l.n) + abs(l.se + l.sw - 2.0 * l.s);
    return horizontal >= vertical;
}

static const float mediumSteps[8] = { 1.5, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 4.0 };
static const float highSteps[10] = { 1.0, 1.0, 1.0, 1.0, 1.5, 2.0, 2.0, 2.0, 2.0, 4.0 };

float TraceEdge(float2 start, float2 stepUV, float edgeLuma, float threshold, out float delta)
{
    int quality = (int)_FXAAConfig.w;
    int extra = quality == 0 ? 3 : quality == 1 ? 8 : 10;
    float distance = 1.0;
    delta = ReadLuma(start + stepUV) - edgeLuma;
    UNITY_LOOP
    for (int i = 0; i < extra && abs(delta) < threshold; i++)
    {
        distance += quality == 2 ? highSteps[i] : mediumSteps[min(i, 7)];
        delta = ReadLuma(start + stepUV * distance) - edgeLuma;
    }
    return abs(delta) < threshold ? distance + 8.0 : distance;
}

float EdgeBlend(float2 uv, float2 along, float2 across, float middle, float other)
{
    float edgeLuma = (middle + other) * 0.5;
    float threshold = abs(middle - other) * 0.25;
    float2 start = uv + across * 0.5;
    float positiveDelta, negativeDelta;
    float positive = TraceEdge(start, along, edgeLuma, threshold, positiveDelta);
    float negative = TraceEdge(start, -along, edgeLuma, threshold, negativeDelta);
    float delta = positive <= negative ? positiveDelta : negativeDelta;
    if ((delta >= 0.0) == (middle >= edgeLuma)) return 0.0;
    return 0.5 - min(positive, negative) / (positive + negative);
}

float4 ApplyFXAA(Varyings input) : SV_Target
{
    float2 uv = input.uv;
    float2 texel = _PostFXSource_TexelSize.xy;
    float4 center = SampleFXAA(uv);
    Neighborhood l = ReadNeighborhood(uv, texel, _FXAALumaInAlpha > 0.5 ? center.a : center.g);
    if (l.range <= 0.0 || l.range < max(_FXAAConfig.x, l.highest * _FXAAConfig.y))
        return center;

    l.ne = ReadLuma(uv + texel);
    l.se = ReadLuma(uv + texel * float2(1, -1));
    l.sw = ReadLuma(uv - texel);
    l.nw = ReadLuma(uv + texel * float2(-1, 1));
    bool horizontal = IsHorizontal(l);
    float2 along = horizontal ? float2(texel.x, 0) : float2(0, texel.y);
    float2 across = horizontal ? float2(0, texel.y) : float2(texel.x, 0);
    float positive = horizontal ? l.n : l.e;
    float negative = horizontal ? l.s : l.w;
    bool towardNegative = abs(negative - l.m) > abs(positive - l.m);
    if (towardNegative) across = -across;
    float blend = max(SubpixelBlend(l), EdgeBlend(uv, along, across, l.m, towardNegative ? negative : positive));
    return SampleFXAA(uv + across * blend);
}
