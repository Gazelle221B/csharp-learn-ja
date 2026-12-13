using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.GamePatterns.Singleton
{
    // 予約帳です。場面に 1 冊だけ置き、どこからでも SiteBook.Instance で使います。
    // 2 冊目が作られたら、2 冊目は自分を消します。消えるときは Instance を null に戻します。
    public sealed class SiteBook : MonoBehaviour
    {
        readonly Dictionary<int, string> guests = new Dictionary<int, string>();

        public static SiteBook Instance { get; private set; }

        public int Refused { get; private set; } // 2 冊目を作ろうとして、消した回数
        public int Count => guests.Count;

        void Awake()
        {
            // もう 1 冊目があるなら、この 2 冊目は要りません。数えてから、自分のゲームオブジェクトを消します。
            if (Instance != null && Instance != this)
            {
                Instance.Refused++;
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        void OnDestroy()
        {
            // 戻さないと、static の Instance は消えた予約帳を指したまま残ります。
            if (Instance == this) Instance = null;
        }

        // 場面を読み込み直しても、この予約帳を消さずに残します(ゲームオブジェクトが一番上の階層のときだけ効きます)。
        public void KeepAcrossScenes() => DontDestroyOnLoad(gameObject);

        public bool Reserve(int site, string guest)
        {
            if (guests.ContainsKey(site)) return false;
            guests[site] = guest;
            return true;
        }

        public bool IsBooked(int site) => guests.ContainsKey(site);
    }
}
