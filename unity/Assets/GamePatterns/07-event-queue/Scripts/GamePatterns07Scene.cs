using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.EventQueue
{
    // 第7回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラとお知らせの待ち行列を作ります。T で宝箱、C でコイン、L でレベルのお知らせを積みます。
    // 出たお知らせは、出た順に上から横長の棒で並びます。棒の長さはまとめた数、左の白い印の位置は出たフレームです
    // (続けて出たときは 1 フレームごとに 1 つ右へずれるので、1 フレームに何個出たかが見えます)。
    public sealed class GamePatterns07Scene : MonoBehaviour
    {
        public const int MaxRows = 6;
        public const string Treasure = "宝箱を開けた";
        public const string Coin = "コインを拾った";
        public const string Level = "レベルが上がった";

        readonly List<Object> owned = new List<Object>();
        readonly List<GameObject> rows = new List<GameObject>();
        Material treasureMaterial, coinMaterial, levelMaterial, markMaterial;
        int lastFrame = -10, burstStart;

        public NoticeQueue Queue { get; private set; }
        public List<string> ShownLines { get; } = new List<string>();

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0.9f, -1.5f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.2f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.07f, 0.08f, 0.12f);

            treasureMaterial = Track(NewMaterial(new Color(0.95f, 0.6f, 0.2f)));
            coinMaterial = Track(NewMaterial(new Color(1f, 0.85f, 0.25f)));
            levelMaterial = Track(NewMaterial(new Color(0.35f, 0.6f, 1f)));
            markMaterial = Track(NewMaterial(new Color(0.9f, 0.92f, 0.95f)));

            Queue = gameObject.AddComponent<NoticeQueue>();
            Queue.Shown += OnShown;
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null) return;
            if (keyboard[Key.T].wasPressedThisFrame) Queue.Send(Treasure);
            if (keyboard[Key.C].wasPressedThisFrame) Queue.Send(Coin);
            if (keyboard[Key.L].wasPressedThisFrame) Queue.Send(Level);
        }

        void OnShown(Notice notice, int frame)
        {
            ShownLines.Add(notice.Count > 1 ? $"{notice.Text} ×{notice.Count}" : notice.Text);
            if (frame - lastFrame > 1) burstStart = frame; // 間が空いたら、印をいちばん左から置き直す
            lastFrame = frame;

            // 新しい棒は、いちばん下に足します。6 本を超えたら、いちばん上(いちばん古い棒)を消して上へ詰めます。
            if (rows.Count == MaxRows)
            {
                Destroy(rows[0]);
                rows.RemoveAt(0);
            }
            var row = new GameObject("Notice " + notice.Text);
            row.transform.SetParent(transform, false);
            Material material = notice.Text == Treasure ? treasureMaterial : notice.Text == Coin ? coinMaterial : levelMaterial;
            float width = 0.6f * notice.Count;
            Box(row.transform, new Vector3(0.6f + width / 2f, 0f, 0f), new Vector3(width - 0.05f, 0.45f, 0.2f), material);
            Box(row.transform, new Vector3(-1.6f + (frame - burstStart) * 0.35f, 0f, 0f), new Vector3(0.25f, 0.25f, 0.2f), markMaterial);
            rows.Add(row);
            for (int i = 0; i < rows.Count; i++)
            {
                rows[i].transform.localPosition = new Vector3(0f, -i * 0.6f, 0f);
            }
        }

        void Box(Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            GameObject box = GameObject.CreatePrimitive(PrimitiveType.Cube);
            box.transform.SetParent(parent, false);
            box.transform.localPosition = position;
            box.transform.localScale = scale;
            Destroy(box.GetComponent<Collider>());
            box.GetComponent<Renderer>().sharedMaterial = material;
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
            if (Queue != null) Queue.Shown -= OnShown;
            foreach (Object item in owned) Destroy(item);
        }
    }
}
