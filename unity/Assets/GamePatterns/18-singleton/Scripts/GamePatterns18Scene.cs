using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.Singleton
{
    // 第18回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ、キャンプ場の地面、テント 4 張り、予約帳を作ります。
    // 1〜4 のキーで、その番号のテントを予約します(もう埋まっていれば何もしません)。
    // B のキーで、2 冊目の予約帳を作ろうとします。2 冊目は自分を消し、予約帳の下に赤い印が増えます。
    public sealed class GamePatterns18Scene : MonoBehaviour
    {
        public const int Sites = 4;

        readonly List<Object> owned = new List<Object>();
        readonly List<Renderer> tents = new List<Renderer>();
        readonly List<GameObject> marks = new List<GameObject>();
        Material free, booked, refused;
        GameObject createdBook; // この場面が作った予約帳のゲームオブジェクト

        public IReadOnlyList<Renderer> Tents => tents;
        public int Marks => marks.Count;
        public Material Free => free;
        public Material Booked => booked;

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(3.2f, 0.4f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 3.2f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.06f, 0.08f, 0.2f);

            free = Track(NewMaterial(new Color(0.55f, 0.58f, 0.6f)));
            booked = Track(NewMaterial(new Color(1f, 0.6f, 0.15f)));
            refused = Track(NewMaterial(new Color(0.95f, 0.25f, 0.25f)));
            Part("Ground", new Vector3(3.2f, -1.6f, 0.5f), new Vector3(10f, 1.2f, 0.2f), Track(NewMaterial(new Color(0.2f, 0.42f, 0.22f))));
            for (int site = 1; site <= Sites; site++)
            {
                GameObject tent = Part("Tent " + site, new Vector3((site - 1) * 1.6f, -0.3f, 0f), new Vector3(1.1f, 1.4f, 0.2f), free);
                tents.Add(tent.GetComponent<Renderer>());
            }
            // 予約帳: 白い板。テントの右に置きます。
            Part("Book Cover", new Vector3(7f, 0.6f, 0f), new Vector3(1f, 1.3f, 0.2f), Track(NewMaterial(new Color(0.95f, 0.93f, 0.85f))));

            // 予約帳は、この場面の子ではなく一番上の階層に作ります(DontDestroyOnLoad は一番上の物にだけ効くため)。
            createdBook = new GameObject("Site Book", typeof(SiteBook));
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null) return;
            if (keyboard[Key.Digit1].wasPressedThisFrame) Reserve(1);
            if (keyboard[Key.Digit2].wasPressedThisFrame) Reserve(2);
            if (keyboard[Key.Digit3].wasPressedThisFrame) Reserve(3);
            if (keyboard[Key.Digit4].wasPressedThisFrame) Reserve(4);
            if (keyboard[Key.B].wasPressedThisFrame) MakeSecondBook();
        }

        // 受付の仕事です。予約帳はフィールドに持たず、SiteBook.Instance でどこからでも届きます。
        public bool Reserve(int site) => SiteBook.Instance != null && SiteBook.Instance.Reserve(site, "お客さん " + site);

        // 売店が、自分用の予約帳をもう 1 冊作ろうとします。2 冊目の Awake が、自分を消します。
        public void MakeSecondBook() => new GameObject("Site Book (2 冊目)", typeof(SiteBook));

        // テントの色と赤い印は、そのフレームの Update が全部終わった後に、予約帳から読み直します。
        void LateUpdate()
        {
            SiteBook book = SiteBook.Instance;
            for (int i = 0; i < tents.Count; i++)
            {
                tents[i].sharedMaterial = book != null && book.IsBooked(i + 1) ? booked : free;
            }
            int count = book != null ? book.Refused : 0;
            while (marks.Count < count)
            {
                marks.Add(Part("Refused " + (marks.Count + 1), new Vector3(6.7f + marks.Count * 0.3f, -0.4f, 0f), new Vector3(0.2f, 0.2f, 0.2f), refused));
            }
        }

        GameObject Part(string name, Vector3 position, Vector3 scale, Material material)
        {
            GameObject part = GameObject.CreatePrimitive(PrimitiveType.Cube);
            part.name = name;
            part.transform.SetParent(transform, false);
            part.transform.localPosition = position;
            part.transform.localScale = scale;
            Destroy(part.GetComponent<Collider>());
            part.GetComponent<Renderer>().sharedMaterial = material;
            return part;
        }

        Material Track(Material material)
        {
            owned.Add(material);
            return material;
        }

        static Material NewMaterial(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            return material;
        }

        void OnDestroy()
        {
            // 作った予約帳も片付けます(2 冊目として消えていたら、もう null です)。
            if (createdBook != null) Destroy(createdBook);
            foreach (Object item in owned) Destroy(item);
        }
    }
}
