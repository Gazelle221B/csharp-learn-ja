using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.Flyweight
{
    // 第13回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラと水槽と、メダカ 8 匹・金魚 4 匹を作ります。
    // 種類ごとに同じ値(色の材質・形・速さ)は FishKind に 1 つだけ作り、魚は種類と位置だけを持ちます。
    // 材質は Renderer.sharedMaterial で、同じ種類の魚みんなに同じ物を付けます。
    // Space を押すと、2 匹目のメダカだけを Renderer.material で白くします(その魚専用の材質が作られます)。
    public sealed class GamePatterns13Scene : MonoBehaviour
    {
        public const float TankWidth = 12f;

        readonly List<Object> owned = new List<Object>();

        public FishKind Medaka { get; private set; }
        public FishKind Goldfish { get; private set; }
        public List<Fish> Fishes { get; } = new List<Fish>();

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(TankWidth / 2f, 0f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 4.2f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.1f, 0.13f, 0.25f);

            GameObject water = GameObject.CreatePrimitive(PrimitiveType.Cube);
            water.name = "Tank";
            water.transform.SetParent(transform, false);
            water.transform.localPosition = new Vector3(TankWidth / 2f, 0f, 1f);
            water.transform.localScale = new Vector3(TankWidth + 0.6f, 3.6f, 0.2f);
            Destroy(water.GetComponent<Collider>());
            water.GetComponent<Renderer>().sharedMaterial = Track(NewMaterial(new Color(0.55f, 0.8f, 0.92f)));

            // 種類は 2 つだけ作ります。材質もここで 1 つずつ作ります。
            Medaka = new FishKind("メダカ", 2f, new Vector3(0.7f, 0.28f, 0.28f), Track(NewMaterial(new Color(0.55f, 0.36f, 0.2f))));
            Goldfish = new FishKind("金魚", 1f, new Vector3(0.95f, 0.5f, 0.4f), Track(NewMaterial(new Color(0.92f, 0.25f, 0.15f))));

            // 3 段に並べます。位置 X だけが魚ごとに違います。
            for (int i = 0; i < 8; i++) Add(Medaka, i * 1.5f, i % 2 == 0 ? 1.1f : -0.1f);
            for (int i = 0; i < 4; i++) Add(Goldfish, 0.7f + i * 3f, -1.1f);
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard[Key.Space].wasPressedThisFrame) MakeSecondMedakaPale();
            Swim(Time.deltaTime);
        }

        void Add(FishKind kind, float x, float y)
        {
            GameObject body = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            body.name = kind.Name + " " + (Fishes.Count + 1);
            body.transform.SetParent(transform, false);
            body.transform.localScale = kind.Shape;
            Destroy(body.GetComponent<Collider>());
            Renderer renderer = body.GetComponent<Renderer>();
            renderer.sharedMaterial = kind.Material; // 分け合う材質を付ける
            var fish = new Fish(kind, renderer, x, y);
            fish.Place();
            Fishes.Add(fish);
        }

        // 魚を種類の速さだけ右へ進めます。右端を越えたら左端へ戻ります。
        public void Swim(float seconds)
        {
            foreach (Fish fish in Fishes)
            {
                fish.X = Mathf.Repeat(fish.X + fish.Kind.Speed * seconds, TankWidth);
                fish.Place();
            }
        }

        // 2 匹目のメダカだけを白くします。Renderer.material を読むと、その魚専用の材質が作られます。
        public void MakeSecondMedakaPale()
        {
            Fish second = Fishes.FindAll(fish => fish.Kind == Medaka)[1];
            if (second.Pale) return;
            second.Pale = true;
            Material own = second.Renderer.material;
            own.SetColor("_BaseColor", new Color(0.95f, 0.95f, 0.95f));
            owned.Add(own);
        }

        // 魚に付いている材質の数を数えます(同じ物は 1 つと数えます)。
        public int MaterialCount()
        {
            var materials = new HashSet<Material>();
            foreach (Fish fish in Fishes) materials.Add(fish.Renderer.sharedMaterial);
            return materials.Count;
        }

        Material Track(Material material)
        {
            owned.Add(material);
            return material;
        }

        public static Material NewMaterial(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            return material;
        }

        void OnDestroy()
        {
            foreach (Object item in owned) Destroy(item);
        }
    }

    // 種類ごとに同じ値。作った後は読むだけです。
    public sealed class FishKind
    {
        public FishKind(string name, float speed, Vector3 shape, Material material)
        {
            Name = name;
            Speed = speed;
            Shape = shape;
            Material = material;
        }

        public string Name { get; }
        public float Speed { get; }
        public Vector3 Shape { get; }
        public Material Material { get; }
    }

    // 魚 1 匹。種類への参照と、自分だけの値(位置・白いか)だけを持ちます。
    public sealed class Fish
    {
        readonly float y;

        public Fish(FishKind kind, Renderer renderer, float x, float y)
        {
            Kind = kind;
            Renderer = renderer;
            X = x;
            this.y = y;
        }

        public FishKind Kind { get; }
        public Renderer Renderer { get; }
        public float X { get; set; }
        public bool Pale { get; set; }

        public void Place() => Renderer.transform.localPosition = new Vector3(X, y, 0f);
    }
}
