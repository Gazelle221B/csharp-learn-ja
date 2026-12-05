#if UNITY_EDITOR
using System;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    public sealed partial class GameLevel
    {
        public bool HasMissingLevelObjects
        {
            get
            {
                if (levelObjects == null) return false;
                for (int i = 0; i < levelObjects.Length; i++)
                {
                    if (!levelObjects[i]) return true;
                }
                return false;
            }
        }

        public bool HasLevelObject(GameLevelObject levelObject) =>
            levelObjects != null && Array.IndexOf(levelObjects, levelObject) >= 0;

        public void RegisterLevelObject(GameLevelObject levelObject)
        {
            if (Application.isPlaying)
            {
                Debug.LogError("再生中はレベルの一覧を変更できません。");
                return;
            }
            if (!levelObject || HasLevelObject(levelObject)) return;
            if (levelObjects == null) levelObjects = Array.Empty<GameLevelObject>();
            Array.Resize(ref levelObjects, levelObjects.Length + 1);
            levelObjects[levelObjects.Length - 1] = levelObject;
        }

        public void RemoveMissingLevelObjects()
        {
            if (Application.isPlaying)
            {
                Debug.LogError("再生中はレベルの一覧を変更できません。");
                return;
            }
            if (levelObjects == null) return;
            int holes = 0;
            for (int i = 0; i < levelObjects.Length - holes; i++)
            {
                if (levelObjects[i]) continue;
                holes++;
                Array.Copy(levelObjects, i + 1, levelObjects, i, levelObjects.Length - i - holes);
                i--;
            }
            Array.Resize(ref levelObjects, levelObjects.Length - holes);
        }
    }
}
#endif
