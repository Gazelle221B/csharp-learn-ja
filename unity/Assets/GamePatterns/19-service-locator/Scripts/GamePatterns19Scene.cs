using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.ServiceLocator
{
    // 第19回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ、鈴、スピーカーを作り、本物の音の係を案内所 Services に登録します。
    // Space で鈴を鳴らします。鈴は Services.Sound に「ちりん」を頼み、揺れます。
    // M で、音の係を本物と何もしない代役で入れ替えます。スピーカーの色(緑=本物、灰=代役)と、
    // 下の印(緑=鳴らした回数、灰=代役が受けた回数)で、どちらが受けたかが分かります。
    public sealed class GamePatterns19Scene : MonoBehaviour
    {
        public const int SampleRate = 44100;
        public const float ChimeSeconds = 0.3f;

        readonly List<Object> owned = new List<Object>();
        readonly List<GameObject> marks = new List<GameObject>();
        readonly List<bool> received = new List<bool>(); // 鳴らすたびに、本物が受けたら true
        Material real, silent, playedMark, silentMark;
        Renderer speaker;
        Transform bell;
        AudioClip clip;
        AudioSoundPlayer player;
        int silentAtStart;
        float swing; // 1 で鳴らした直後、0 で止まっている

        public AudioSoundPlayer Player => player;
        public AudioClip Clip => clip;
        public bool Muted => Services.Sound != player;
        public int SilentCalls => Services.Silent.Calls - silentAtStart; // この場面で代役が受けた回数
        public int Rings { get; private set; }
        public Transform Bell => bell;
        public Renderer Speaker => speaker;
        public Material Real => real;
        public Material Silent => silent;
        public int Marks => marks.Count;
        public IReadOnlyList<bool> Received => received;

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(1.5f, 0f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.6f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.1f, 0.12f, 0.16f);

            real = Track(NewMaterial(new Color(0.3f, 0.85f, 0.45f)));
            silent = Track(NewMaterial(new Color(0.45f, 0.47f, 0.5f)));
            playedMark = Track(NewMaterial(new Color(0.3f, 0.85f, 0.45f)));
            silentMark = Track(NewMaterial(new Color(0.65f, 0.67f, 0.7f)));

            // 鈴: 上の点で吊るし、揺れるときは吊るした点のまわりに回ります。
            bell = new GameObject("Bell Pivot").transform;
            bell.SetParent(transform, false);
            bell.localPosition = new Vector3(0f, 1.6f, 0f);
            Part("Bell String", bell, new Vector3(0f, -0.4f, 0f), new Vector3(0.06f, 0.8f, 0.06f), silent);
            Part("Bell", bell, new Vector3(0f, -1.3f, 0f), new Vector3(1f, 1f, 0.3f), Track(NewMaterial(new Color(1f, 0.8f, 0.25f))));
            speaker = Part("Speaker", transform, new Vector3(3f, 0.4f, 0f), new Vector3(1.1f, 1.3f, 0.3f), real).GetComponent<Renderer>();

            // 本物の音の係。音は、0.3 秒の高い「ちりん」をその場で作ります。
            var source = gameObject.AddComponent<AudioSource>();
            source.playOnAwake = false;
            clip = MakeChime();
            player = new AudioSoundPlayer(source, clip);
            silentAtStart = Services.Silent.Calls;
            Services.Provide(player);
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null)
            {
                if (keyboard[Key.Space].wasPressedThisFrame) Ring();
                if (keyboard[Key.M].wasPressedThisFrame) ToggleMute();
            }
            swing = Mathf.Max(0f, swing - Time.deltaTime);
            bell.localRotation = Quaternion.Euler(0f, 0f, 25f * swing * Mathf.Sin(swing * 20f));
        }

        // 鈴は、誰が音の係かを知りません。案内所に今の係を聞いて頼むだけです。
        public void Ring()
        {
            received.Add(Services.Sound == player);
            Services.Sound.Play("ちりん");
            Rings++;
            swing = 1f;
        }

        public void ToggleMute() => Services.Provide(Muted ? player : Services.Silent);

        void LateUpdate()
        {
            speaker.sharedMaterial = Muted ? silent : real;
            // 鳴らした順に、本物が受けたら緑、代役が受けたら灰の印を右へ並べます。
            while (marks.Count < received.Count)
            {
                marks.Add(Part("Mark " + (marks.Count + 1), transform, new Vector3(2.4f + marks.Count * 0.3f, -1.1f, 0f),
                    new Vector3(0.2f, 0.2f, 0.2f), received[marks.Count] ? playedMark : silentMark));
            }
        }

        // 880 Hz の音を、だんだん小さくしながら 0.3 秒ぶん作ります。値は -1〜1 の範囲です。
        AudioClip MakeChime()
        {
            int length = Mathf.RoundToInt(SampleRate * ChimeSeconds);
            var samples = new float[length];
            for (int i = 0; i < length; i++)
            {
                float t = (float)i / SampleRate;
                samples[i] = 0.4f * Mathf.Sin(2f * Mathf.PI * 880f * t) * (1f - (float)i / length);
            }
            AudioClip chime = AudioClip.Create("Chime", length, 1, SampleRate, false);
            chime.SetData(samples, 0);
            return chime;
        }

        GameObject Part(string name, Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            GameObject part = GameObject.CreatePrimitive(PrimitiveType.Cube);
            part.name = name;
            part.transform.SetParent(parent, false);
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
            // 案内所は static なので、場面が消えても残ります。消える AudioSource を指したままにしないよう、代役に戻します。
            if (Services.Sound == player) Services.Provide(null);
            if (clip != null) Destroy(clip);
            foreach (Object item in owned) Destroy(item);
        }
    }
}
