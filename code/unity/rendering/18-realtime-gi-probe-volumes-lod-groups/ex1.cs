Scene scene = new Scene();
scene.BoxEmission = 0.5f;
scene.SetEmissive(0.5f);

Console.WriteLine("[光を変える]");
foreach (float intensity in new[] { 1, 0.3f, 0, 1 })
{
    scene.LightIntensity = intensity;
    float a = scene.SampleIndirect(true, false);
    float b = scene.SampleIndirect(false, true);
    float c = scene.SampleIndirect(true, true);
    float d = scene.SampleIndirect(false, false);
    Print($"光{intensity:F1} {a:F2} {b:F2} {c:F2} {d:F2}");
}

Console.WriteLine("[発光を消す]");
ShowBox("はじめ", scene);
scene.BoxEmission = 0;
ShowBox("知らせる前", scene);
scene.SetEmissive(0);
ShowBox("知らせた後", scene);
scene.BoxEmission = 2;
scene.SetEmissive(2);
ShowBox("強くする", scene);
scene.SetEmissive(0.25f);
ShowBox("弱く知らせる", scene);

static void ShowBox(string name, Scene scene)
{
    float floor = scene.SampleIndirect(false, true);
    Print($"{name} 箱{scene.BoxEmission:F1} 床{floor:F2}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class Scene
{
    const float SunToFloor = 0.2f; // 光源の光が、跳ね返って床へ届く割合
    const float BoxToFloor = 0.4f; // 光る箱の光が、床へ届く割合
    const float Baked = 0.3f; // 光の強さ 1 のときに焼いた値
    const float Environment = 0.25f; // SampleSH で読む環境光

    float knownEmission; // リアルタイム GI が知っている、箱の発光

    public float LightIntensity { get; set; } = 1;
    public float BoxEmission { get; set; } // 画面に見える、箱の発光

    // DynamicGI.SetEmissive にあたる
    public void SetEmissive(float emission)
    {
        knownEmission = emission;
    }

    // リアルタイム GI の画像の値
    float GetRealtimeLight()
    {
        return LightIntensity * SunToFloor + knownEmission * BoxToFloor;
    }

    public float SampleIndirect(bool lightmap, bool dynamicLightmap)
    {
        if (lightmap && dynamicLightmap) return Baked + GetRealtimeLight();
        if (dynamicLightmap) return GetRealtimeLight();
        if (lightmap) return Baked;
        return Environment;
    }
}
