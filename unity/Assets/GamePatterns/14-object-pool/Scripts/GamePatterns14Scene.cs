using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.ObjectPool
{
    // 第14回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラとシャボン玉の機械を作ります。玉は UnityEngine.Pool の ObjectPool<GameObject> から借ります。
    // 借りるときは SetActive(true)、返すときは SetActive(false) にするだけで、捨てません。
    // Space を押すたびに玉を 1 つ吹きます。玉は上へ進み、決めた高さで割れて棚へ返ります。
    // 同時に飛べるのは 3 つまでで、空きがないときは吹きません(第14回の「作らない」)。
    public sealed class GamePatterns14Scene : MonoBehaviour
    {
        public const int MaxBubbles = 3;
        public const float RiseSpeed = 1.5f;
        public const float PopHeight = 3f;
        public static readonly Vector3 Nozzle = new Vector3(0f, -1.2f, 0f);

        readonly List<Object> owned = new List<Object>();
        Material bubbleMaterial;

        // この回の名前空間も ObjectPool なので、Unity の棚は UnityEngine.Pool から書きます。
        public UnityEngine.Pool.ObjectPool<GameObject> Pool { get; private set; }
        public List<Bubble> Flying { get; } = new List<Bubble>();

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 0.3f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.4f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.08f, 0.25f, 0.18f);

            GameObject machine = GameObject.CreatePrimitive(PrimitiveType.Cube);
            machine.name = "Bubble Machine";
            machine.transform.SetParent(transform, false);
            machine.transform.localPosition = Nozzle + new Vector3(0f, -0.45f, 0f);
            machine.transform.localScale = new Vector3(1.4f, 0.6f, 0.6f);
            Destroy(machine.GetComponent<Collider>());
            machine.GetComponent<Renderer>().sharedMaterial = Track(NewMaterial(new Color(0.55f, 0.57f, 0.6f)));
            bubbleMaterial = Track(NewMaterial(new Color(0.6f, 0.88f, 1f)));

            // 作り方・貸すとき・返すとき・捨てるときの 4 つを渡します。
            Pool = new UnityEngine.Pool.ObjectPool<GameObject>(
                createFunc: CreateBubble,
                actionOnGet: bubble => bubble.SetActive(true),
                actionOnRelease: bubble => bubble.SetActive(false),
                actionOnDestroy: bubble => Destroy(bubble),
                collectionCheck: true,
                defaultCapacity: MaxBubbles,
                maxSize: MaxBubbles);
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard[Key.Space].wasPressedThisFrame) Blow();
            Step(Time.deltaTime);
        }

        GameObject CreateBubble()
        {
            GameObject bubble = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            bubble.name = "Bubble " + (Pool.CountAll + 1);
            bubble.transform.SetParent(transform, false);
            bubble.transform.localScale = Vector3.one * 0.55f;
            Destroy(bubble.GetComponent<Collider>());
            bubble.GetComponent<Renderer>().sharedMaterial = bubbleMaterial;
            return bubble;
        }

        // 玉を 1 つ借りて吹きます。空きがなければ吹かずに false を返します。
        public bool Blow()
        {
            if (Pool.CountActive >= MaxBubbles) return false;
            GameObject item = Pool.Get();
            // 借りた玉は前に使った物かもしれないので、値を全部はじめに戻します。
            item.transform.localPosition = Nozzle;
            Flying.Add(new Bubble(item));
            return true;
        }

        // 玉を上へ進めます。割れる高さまで来た玉は、一覧から除いて棚へ返します(出ていく道はここだけ)。
        public void Step(float seconds)
        {
            for (int i = Flying.Count - 1; i >= 0; i--)
            {
                Bubble bubble = Flying[i];
                bubble.Height += RiseSpeed * seconds;
                // 少しだけ左右に揺らします。
                bubble.Item.transform.localPosition = Nozzle + new Vector3(Mathf.Sin(bubble.Height * 2f) * 0.35f, bubble.Height, 0f);
                if (bubble.Height >= PopHeight)
                {
                    Flying.RemoveAt(i);
                    Pool.Release(bubble.Item);
                }
            }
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
            Pool?.Dispose();
            foreach (Object item in owned) Destroy(item);
        }
    }

    // 飛んでいる玉 1 つ。借りたゲームオブジェクトと、吹いてから上がった高さを持ちます。
    public sealed class Bubble
    {
        public Bubble(GameObject item) => Item = item;

        public GameObject Item { get; }
        public float Height { get; set; }
    }
}
