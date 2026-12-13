using UnityEngine;

namespace CSharpLearn.GamePatterns.ServiceLocator
{
    // 「音を鳴らす」という仕事の約束です。誰が鳴らすかは決めません。
    public interface ISoundPlayer
    {
        void Play(string name);
    }

    // 案内所です。音の係を登録しておき、聞かれたら今の係を返します。
    // 登録がないときは、何もしない代役 Silent を返すので、頼む側は null を気にしなくて済みます。
    public static class Services
    {
        public static SilentSoundPlayer Silent { get; } = new SilentSoundPlayer();

        public static ISoundPlayer Sound { get; private set; } = Silent;

        public static void Provide(ISoundPlayer player) => Sound = player ?? Silent;
    }

    // 何もしない代役です。鳴らさずに、頼まれた回数だけ数えます。
    public sealed class SilentSoundPlayer : ISoundPlayer
    {
        public int Calls { get; private set; }

        public void Play(string name) => Calls++;
    }

    // 本物の音の係です。場面の AudioSource で、作っておいた音 AudioClip を 1 回鳴らします。
    public sealed class AudioSoundPlayer : ISoundPlayer
    {
        readonly AudioSource source;
        readonly AudioClip clip;

        public AudioSoundPlayer(AudioSource source, AudioClip clip)
        {
            this.source = source;
            this.clip = clip;
        }

        public int Played { get; private set; }

        public void Play(string name)
        {
            source.PlayOneShot(clip, 1f);
            Played++;
        }
    }
}
