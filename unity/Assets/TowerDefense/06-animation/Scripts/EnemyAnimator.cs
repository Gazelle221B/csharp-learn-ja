using System;
using UnityEngine;
using UnityEngine.Animations;
using UnityEngine.Playables;

namespace CSharpLearn.TowerDefense.Animation
{
    [Serializable]
    public sealed class EnemyAnimator
    {
        public enum Clip { Move, Intro, Outro, Dying, Appear, Disappear }

        const float transitionSpeed = 5f;
        PlayableGraph graph;
        AnimationMixerPlayable mixer;
        [SerializeField] Clip currentClip, previousClip;
        [SerializeField] double clipTime;
        [SerializeField] float transitionProgress = -1f;
        bool hasAppearClip, hasDisappearClip;
        double disappearDelay;

        public Clip CurrentClip => currentClip;
        public double Time => clipTime;
        public bool IsValid => graph.IsValid();
        public bool IsDone => clipTime >= GetPlayable(currentClip).GetDuration();
        public float Weight(Clip clip) => mixer.GetInputWeight((int)clip);
        public double MoveSpeed => GetPlayable(Clip.Move).GetSpeed();
        public double DisappearDelay => disappearDelay;

        public void Configure(Animator animator, EnemyAnimationConfig config)
        {
            Destroy();
            hasAppearClip = config.Appear;
            hasDisappearClip = config.Disappear;
            graph = PlayableGraph.Create("Tower Defense Enemy");
            // ゲームと同じ時間を一度だけ渡すと、停止中の敵も勝手に動きません。
            graph.SetTimeUpdateMode(DirectorUpdateMode.Manual);
            mixer = AnimationMixerPlayable.Create(graph, hasAppearClip || hasDisappearClip ? 6 : 4);
            AddClip(Clip.Move, config.Move, true);
            AddClip(Clip.Intro, config.Intro, false);
            AddClip(Clip.Outro, config.Outro, false);
            AddClip(Clip.Dying, config.Dying, false);
            if (hasAppearClip) AddClip(Clip.Appear, config.Appear, false);
            if (hasDisappearClip) AddClip(Clip.Disappear, config.Disappear, false);
            var output = AnimationPlayableOutput.Create(graph, "Enemy", animator);
            output.SetSourcePlayable(mixer);
            graph.Play();
        }

        void AddClip(Clip index, AnimationClip animation, bool looping)
        {
            var clip = AnimationClipPlayable.Create(graph, animation);
            if (!looping) clip.SetDuration(animation.length);
            clip.Pause();
            mixer.ConnectInput((int)index, clip, 0);
        }

        Playable GetPlayable(Clip clip) => mixer.GetInput((int)clip);

        public void PlayIntro()
        {
            for (int i = 0; i < mixer.GetInputCount(); i++)
            {
                var clip = mixer.GetInput(i);
                mixer.SetInputWeight(i, 0f);
                if (!clip.IsValid()) continue;
                clip.SetTime(0d);
                clip.SetDone(false);
                clip.Pause();
            }
            currentClip = previousClip = Clip.Intro;
            clipTime = 0d;
            transitionProgress = -1f;
            GetPlayable(Clip.Intro).Play();
            mixer.SetInputWeight((int)Clip.Intro, 1f);
            if (hasAppearClip)
            {
                GetPlayable(Clip.Appear).Play();
                mixer.SetInputWeight((int)Clip.Appear, 1f);
            }
            graph.Play();
            graph.Evaluate(0f);
        }

        public void PlayMove(float speed)
        {
            GetPlayable(Clip.Move).SetSpeed(speed);
            BeginTransition(Clip.Move);
            if (hasAppearClip)
            {
                mixer.SetInputWeight((int)Clip.Appear, 0f);
                GetPlayable(Clip.Appear).Pause();
            }
        }

        public void PlayOutro() => BeginTransition(Clip.Outro);
        public void PlayDying() => BeginTransition(Clip.Dying);

        void BeginTransition(Clip nextClip)
        {
            // 切替の途中で倒れた場合も、さらに前の姿を混ぜ続けないようにします。
            if (transitionProgress >= 0f)
            {
                mixer.SetInputWeight((int)previousClip, 0f);
                GetPlayable(previousClip).Pause();
            }
            mixer.SetInputWeight((int)currentClip, 1f);
            mixer.SetInputWeight((int)nextClip, 0f);
            previousClip = currentClip;
            currentClip = nextClip;
            clipTime = 0d;
            transitionProgress = 0f;
            var clip = GetPlayable(nextClip);
            clip.SetTime(0d);
            clip.SetDone(false);
            clip.Play();
            if (nextClip >= Clip.Outro && hasDisappearClip)
            {
                var disappear = GetPlayable(Clip.Disappear);
                disappearDelay = Math.Max(0d, clip.GetDuration() - disappear.GetDuration());
                disappear.SetTime(0d);
                disappear.SetDone(false);
                disappear.Pause();
                mixer.SetInputWeight((int)Clip.Disappear, 1f);
            }
            // Play の直後は初期化の評価を済ませ、次の更新から時間を進めます。
            graph.Evaluate(0f);
        }

        public void GameUpdate(float deltaTime)
        {
            if (transitionProgress >= 0f)
            {
                transitionProgress = Mathf.Min(1f, transitionProgress + deltaTime * transitionSpeed);
                mixer.SetInputWeight((int)currentClip, transitionProgress);
                mixer.SetInputWeight((int)previousClip, 1f - transitionProgress);
                if (transitionProgress >= 1f)
                {
                    GetPlayable(previousClip).Pause();
                    transitionProgress = -1f;
                }
            }
            graph.Evaluate(deltaTime);
            clipTime = GetPlayable(currentClip).GetTime();
            if (currentClip >= Clip.Outro && hasDisappearClip)
            {
                // SetDelay は非推奨なので、主役のクリップの時刻から待ち時間を引きます。
                var disappear = GetPlayable(Clip.Disappear);
                disappear.SetTime(Math.Max(0d, clipTime - disappearDelay));
                graph.Evaluate(0f);
            }
        }

        public void RestoreAfterHotReload(Animator animator, EnemyAnimationConfig config, float speed)
        {
            Clip savedClip = currentClip;
            double savedTime = clipTime;
            Configure(animator, config);
            currentClip = previousClip = savedClip;
            transitionProgress = -1f;
            GetPlayable(Clip.Move).SetSpeed(speed);
            var clip = GetPlayable(currentClip);
            clip.Play();
            mixer.SetInputWeight((int)currentClip, 1f);
            graph.Evaluate(0f);
            clip.SetTime(savedTime);
            if (currentClip == Clip.Intro && hasAppearClip)
            {
                var appear = GetPlayable(Clip.Appear);
                appear.SetTime(savedTime);
                appear.Play();
                mixer.SetInputWeight((int)Clip.Appear, 1f);
            }
            else if (currentClip >= Clip.Outro && hasDisappearClip)
            {
                var disappear = GetPlayable(Clip.Disappear);
                disappearDelay = Math.Max(0d, clip.GetDuration() - disappear.GetDuration());
                disappear.SetTime(Math.Max(0d, savedTime - disappearDelay));
                mixer.SetInputWeight((int)Clip.Disappear, 1f);
            }
            clipTime = savedTime;
            graph.Evaluate(0f);
        }

        public void Stop()
        {
            if (graph.IsValid()) graph.Stop();
        }

        public void Destroy()
        {
            if (graph.IsValid()) graph.Destroy();
        }
    }
}
