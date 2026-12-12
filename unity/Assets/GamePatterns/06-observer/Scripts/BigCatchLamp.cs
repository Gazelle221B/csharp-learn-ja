using UnityEngine;

namespace CSharpLearn.GamePatterns.Observer
{
    // 大物(50cm 以上)が釣れたら、1 秒だけ明かりを点けます。
    // 図鑑の棚と同じく、OnEnable で登録し、OnDisable で解除します。
    public sealed class BigCatchLamp : MonoBehaviour
    {
        public const int BigSize = 50;
        public const float LitSeconds = 1f;

        float litTime;

        public FishingRod Rod { get; set; }
        public Renderer Bulb { get; set; }
        public Material OnMaterial { get; set; }
        public Material OffMaterial { get; set; }
        public int Flashes { get; private set; }
        public bool Lit => litTime > 0f;

        void OnEnable()
        {
            if (Rod != null) Rod.Caught += OnCaught;
        }

        void OnDisable()
        {
            if (Rod != null) Rod.Caught -= OnCaught;
        }

        void OnCaught(Fish fish)
        {
            if (fish.Size < BigSize) return;
            Flashes++;
            litTime = LitSeconds;
        }

        void Update()
        {
            litTime = Mathf.Max(litTime - Time.deltaTime, 0f);
            if (Bulb != null) Bulb.sharedMaterial = Lit ? OnMaterial : OffMaterial;
        }
    }
}
