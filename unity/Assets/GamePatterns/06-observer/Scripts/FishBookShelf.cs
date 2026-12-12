using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.GamePatterns.Observer
{
    // 図鑑の棚です。まだ載っていない種類の魚が釣れたら、棚に箱を 1 つ足します。
    // 動いている間(OnEnable から OnDisable まで)だけ、竿の Caught に登録しておきます。
    public sealed class FishBookShelf : MonoBehaviour
    {
        readonly List<string> names = new List<string>();

        public FishingRod Rod { get; set; }
        public Material BoxMaterial { get; set; }
        public IReadOnlyList<string> Names => names;

        void OnEnable()
        {
            if (Rod != null) Rod.Caught += OnCaught;
        }

        // 消されるときや止められるときに、Unity が呼びます。ここで必ず解除します。
        void OnDisable()
        {
            if (Rod != null) Rod.Caught -= OnCaught;
        }

        void OnCaught(Fish fish)
        {
            if (names.Contains(fish.Name)) return;
            names.Add(fish.Name);
            GameObject box = GameObject.CreatePrimitive(PrimitiveType.Cube);
            box.name = "Book " + fish.Name;
            box.transform.SetParent(transform, false);
            box.transform.localPosition = new Vector3((names.Count - 1) * 0.7f, 0f, 0f);
            box.transform.localScale = new Vector3(0.5f, 0.7f, 0.3f);
            Destroy(box.GetComponent<Collider>());
            box.GetComponent<Renderer>().sharedMaterial = BoxMaterial;
        }
    }
}
