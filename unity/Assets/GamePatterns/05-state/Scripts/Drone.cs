using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.GamePatterns.State
{
    // ドローン本体です。今の様子(State)を 1 つ持ち、キーと毎フレームの仕事を、その様子に任せます。
    // 様子を切り替えるのは ChangeTo だけです。U で飛ぶ、L で降りる、C で充電の線をつなぐ・外す、P で写真を撮ります。
    public sealed class Drone : MonoBehaviour
    {
        [SerializeField] float battery = 30f;

        public IDroneState State { get; private set; } = new LandedState();
        public float Battery { get => battery; set => battery = value; }
        public bool Propeller { get; set; }
        public bool Cable { get; set; }
        public float Height { get; set; }
        public int LastFlightPhotos { get; set; }
        public int Changes { get; private set; } // 様子が切り替わった回数

        // 見た目です(場面を作るスクリプトが登録します)。
        public Transform Body { get; set; }
        public Transform PropellerBar { get; set; }
        public GameObject CableObject { get; set; }

        // キーの文字を、今の様子に渡します。テストからも、これを呼んで試せます。
        public void Handle(char key) => ChangeTo(State.Handle(this, key));

        void ChangeTo(IDroneState next)
        {
            if (next == null) return;
            State.Exit(this);
            State = next;
            State.Enter(this);
            Changes++;
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null)
            {
                if (keyboard[Key.U].wasPressedThisFrame) Handle('u');
                if (keyboard[Key.L].wasPressedThisFrame) Handle('l');
                if (keyboard[Key.C].wasPressedThisFrame) Handle('c');
                if (keyboard[Key.P].wasPressedThisFrame) Handle('p');
            }
            ChangeTo(State.Tick(this, Time.deltaTime));
            Draw();
        }

        void Draw()
        {
            if (Body != null) Body.localPosition = new Vector3(0f, Height, 0f);
            if (PropellerBar != null && Propeller) PropellerBar.Rotate(0f, 720f * Time.deltaTime, 0f);
            if (CableObject != null) CableObject.SetActive(Cable);
        }
    }
}
