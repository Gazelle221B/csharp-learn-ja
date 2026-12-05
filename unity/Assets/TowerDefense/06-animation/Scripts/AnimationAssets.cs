#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEngine;

namespace CSharpLearn.TowerDefense.Animation
{
    public static class AnimationAssets
    {
        const string folder = "Assets/TowerDefense/06-animation/Resources/TowerDefenseAnimation";

        [InitializeOnLoadMethod]
        static void ScheduleDefaults() => EditorApplication.delayCall += EnsureDefaults;

        public static void EnsureDefaults()
        {
            if (AssetDatabase.LoadAssetAtPath<EnemyAnimationConfig>(folder + "/CubeAnimations.asset")) return;
            Directory.CreateDirectory(folder);
            AssetDatabase.Refresh();
            AnimationClip move = NewClip("EnemyMove", 1f);
            Curve(move, "localPosition.y", new Keyframe(0f, 0.25f, 2f, 2f),
                new Keyframe(0.5f, 0.75f, 0f, 0f), new Keyframe(1f, 0.25f, -2f, -2f));
            Scale(move, 1f, 0.5f, 0.5f);
            var settings = AnimationUtility.GetAnimationClipSettings(move);
            settings.loopTime = true;
            AnimationUtility.SetAnimationClipSettings(move, settings);

            AnimationClip intro = NewClip("EnemyIntro", 0.5f);
            Curve(intro, "localPosition.y", new Keyframe(0f, 0f), new Keyframe(0.5f, 0.25f));
            Scale(intro, 0.5f, 0f, 0.5f);

            AnimationClip outro = NewClip("EnemyOutro", 1f);
            Curve(outro, "localPosition.y", new Keyframe(0f, 0.25f), new Keyframe(1f, 1.25f));
            Curve(outro, "localEulerAnglesRaw.y", new Keyframe(0f, 0f), new Keyframe(1f, 360f));
            Scale(outro, 1f, 0.5f, 0f);

            AnimationClip dying = NewClip("EnemyDying", 1f);
            Curve(dying, "localPosition.z", new Keyframe(0f, 0f), new Keyframe(0.5f, 0.5f), new Keyframe(1f, 0.5f));
            Curve(dying, "localPosition.y", new Keyframe(0f, 0.25f), new Keyframe(0.5f, 0.25f), new Keyframe(1f, 0f));
            Curve(dying, "localEulerAnglesRaw.x", new Keyframe(0f, 0f), new Keyframe(0.5f, 90f), new Keyframe(1f, 90f));
            foreach (string axis in new[] { "x", "y", "z" })
                Curve(dying, "localScale." + axis, new Keyframe(0f, 0.5f), new Keyframe(0.5f, 0.5f), new Keyframe(1f, 0f));

            AnimationClip appear = NewClip("EnemyAppear", 0.5f);
            Scale(appear, 0.5f, 0f, 1f);
            AnimationClip disappear = NewClip("EnemyDisappear", 0.5f);
            Scale(disappear, 0.5f, 1f, 0f);
            var config = ScriptableObject.CreateInstance<EnemyAnimationConfig>();
            config.Configure(move, intro, outro, dying);
            AssetDatabase.CreateAsset(config, folder + "/CubeAnimations.asset");
            AssetDatabase.SaveAssets();
        }

        static AnimationClip NewClip(string name, float duration)
        {
            var clip = new AnimationClip { name = name, frameRate = 60f };
            // 全クリップの長さを記録し、他の状態へ前の曲線が残るのも防ぎます。
            Curve(clip, "localPosition.x", new Keyframe(0f, 0f), new Keyframe(duration, 0f));
            AssetDatabase.CreateAsset(clip, folder + "/" + name + ".anim");
            return clip;
        }

        static void Curve(AnimationClip clip, string property, params Keyframe[] keys) =>
            AnimationUtility.SetEditorCurve(clip,
                EditorCurveBinding.FloatCurve("", typeof(Transform), property), new AnimationCurve(keys));

        static void Scale(AnimationClip clip, float duration, float from, float to)
        {
            foreach (string axis in new[] { "x", "y", "z" })
                Curve(clip, "localScale." + axis, new Keyframe(0f, from), new Keyframe(duration, to));
        }
    }
}
#endif
