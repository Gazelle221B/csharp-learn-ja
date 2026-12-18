Show(new float3(0.1f, 0.3f, 0.2f), 0.5f);
Show(new float3(-0.4f, -0.2f, -0.5f), 0.5f);
Show(new float3(0.6f, 0.1f, -0.1f), 0.5f);
Show(new float3(0.3f, -0.4f, -0.7f), -0.4f);
Show(new float3(-0.7f, 0.1f, 0.3f), 0.5f);
Show(new float3(0.2f, -0.3f, 0.6f), 0.5f);

static void Show(float3 position, float displacement)
{
    Particle particle = new Particle
    {
        position = position, aliveTimePercent = 40f
    };
    particle = UpdateParticle(particle, displacement);
    Console.WriteLine($"[粒 {Format(position)}]");
    Console.WriteLine($"位置 {Format(particle.position)}");
    Console.WriteLine($"速度 {Format(particle.velocity)}");
    Console.WriteLine($"寿命の割合 {Round(particle.aliveTimePercent)}");
}

static Particle UpdateParticle(Particle particle, float displacement)
{
    float3 p = particle.position;
    p.y = 0f;
    Sample noise = GetNoise(p);
    float h = noise.v * displacement;
    float dx = noise.dx * displacement, dz = noise.dz * displacement;
    particle.position = new float3(p.x, h + 0.05f, p.z);
    particle.velocity = new float3(-dx, 0f, -dz);
    if (MathF.Abs(p.x) > 0.5f || MathF.Abs(p.z) > 0.5f)
        particle.aliveTimePercent = 100f;
    return particle;
}

// ノイズの代わりに、手でも確かめられる坂を使う
static Sample GetNoise(float3 p) => new Sample
{
    v = 0.18f + 0.6f * p.x + 1.5f * p.y + 0.8f * p.z
        + 2f * (p.x - 0.1f) * (p.z - 0.2f),
    dx = 0.6f + 2f * (p.z - 0.2f),
    dz = 0.8f + 2f * (p.x - 0.1f)
};

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F2}");

struct Particle
{
    public float3 position, velocity;
    public float aliveTimePercent;
}

// 高さと、X・Z を動かしたときの傾き
struct Sample
{
    public float v, dx, dz;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
