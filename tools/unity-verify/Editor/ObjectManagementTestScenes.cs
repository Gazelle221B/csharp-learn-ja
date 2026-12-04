using System;
using System.Collections.Generic;
using System.Reflection;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using L05 = CSharpLearn.ObjectManagement.Lesson05;
using L06 = CSharpLearn.ObjectManagement.Lesson06;
using L07 = CSharpLearn.ObjectManagement.Lesson07;
using L08 = CSharpLearn.ObjectManagement.Lesson08;

namespace UnityVerify
{
    public static class ObjectManagementTestScenes
    {
        public const string First = "Assets/UnityVerify/Generated/ObjectManagementTestLevel1.unity";
        public const string Second = "Assets/UnityVerify/Generated/ObjectManagementTestLevel2.unity";
        public const string ZoneLevel = "Assets/UnityVerify/Generated/ObjectManagementTestZoneLevel.unity";
        public const string StateLevel = "Assets/UnityVerify/Generated/ObjectManagementTestStateLevel.unity";
        public const string ConfigLevel = "Assets/UnityVerify/Generated/ObjectManagementTestConfigLevel.unity";
        public const string FactoryLevel = "Assets/UnityVerify/Generated/ObjectManagementTestFactoryLevel.unity";

        public static void Configure()
        {
            var previousActive = SceneManager.GetActiveScene();
            if (string.IsNullOrEmpty(previousActive.path))
            {
                EditorSceneManager.SaveScene(previousActive,
                    "Assets/UnityVerify/Generated/ObjectManagementTestBootstrap.unity");
            }
            var scenes = new List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
            SaveScene(First, scenes, null);
            SaveScene(Second, scenes, null);
            SaveScene(ZoneLevel, scenes, BuildZoneLevel);
            SaveScene(StateLevel, scenes, BuildStateLevel);
            SaveScene(ConfigLevel, scenes, BuildConfigLevel);
            SaveScene(FactoryLevel, scenes, BuildFactoryLevel);

            if (previousActive.IsValid() && previousActive.isLoaded)
                SceneManager.SetActiveScene(previousActive);
            EditorBuildSettings.scenes = scenes.ToArray();
        }

        private static void SaveScene(string path, List<EditorBuildSettingsScene> scenes, System.Action populate)
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            populate?.Invoke();
            EditorSceneManager.SaveScene(scene, path);
            EditorSceneManager.CloseScene(scene, true);
            scenes.RemoveAll(entry => entry.path == path);
            scenes.Add(new EditorBuildSettingsScene(path, true));
        }

        private static void BuildZoneLevel()
        {
            var zoneObject = new GameObject("Sphere Spawn Zone");
            zoneObject.transform.position = new Vector3(10f, 0f, 0f);
            zoneObject.transform.localScale = Vector3.one * 2f;
            var zone = zoneObject.AddComponent<L05.SphereSpawnZone>();
            SetField(zone, "surfaceOnly", true);

            var level = new GameObject("Game Level").AddComponent<L05.GameLevel>();
            SetField(level, "spawnZone", zone);
        }

        private static void BuildStateLevel()
        {
            var rotatorObject = new GameObject("Rotating Root");
            var rotator = rotatorObject.AddComponent<L06.RotatingObject>();
            SetField(rotator, "angularVelocity", new Vector3(0f, 90f, 0f));

            var compositeObject = new GameObject("Composite Spawn Zone");
            compositeObject.transform.SetParent(rotatorObject.transform, false);
            var composite = compositeObject.AddComponent<L06.CompositeSpawnZone>();

            var left = new GameObject("Left Zone");
            left.transform.SetParent(compositeObject.transform, false);
            left.transform.localPosition = new Vector3(-5f, 0f, 0f);
            left.transform.localScale = Vector3.one * 0.1f;
            var leftZone = left.AddComponent<L06.SphereSpawnZone>();

            var right = new GameObject("Right Zone");
            right.transform.SetParent(compositeObject.transform, false);
            right.transform.localPosition = new Vector3(5f, 0f, 0f);
            right.transform.localScale = Vector3.one * 0.1f;
            var rightZone = right.AddComponent<L06.SphereSpawnZone>();

            SetField(composite, "spawnZones", new L06.SpawnZone[] { leftZone, rightZone });
            SetField(composite, "sequential", true);

            var level = new GameObject("Game Level").AddComponent<L06.GameLevel>();
            SetField(level, "spawnZone", composite);
            SetField(level, "persistentObjects", new L06.PersistableObject[] { rotator, composite });
        }

        private static void BuildConfigLevel()
        {
            var zoneObject = new GameObject("Configured Spawn Zone");
            zoneObject.transform.localScale = Vector3.one * 0.5f;
            var zone = zoneObject.AddComponent<L07.SphereSpawnZone>();
            SetField(zone, "spawnConfig", new L07.SpawnZone.SpawnConfiguration
            {
                movementDirection = L07.SpawnZone.SpawnConfiguration.MovementDirection.Upward,
                speed = new L07.FloatRange { min = 2f, max = 2f },
                angularSpeed = new L07.FloatRange { min = 45f, max = 45f },
                scale = new L07.FloatRange { min = 0.5f, max = 0.5f },
                color = new L07.ColorRangeHSV
                {
                    hue = new L07.FloatRange { min = 0.5f, max = 0.5f },
                    saturation = new L07.FloatRange { min = 1f, max = 1f },
                    value = new L07.FloatRange { min = 1f, max = 1f }
                }
            });

            var level = new GameObject("Game Level").AddComponent<L07.GameLevel>();
            SetField(level, "spawnZone", zone);
        }

        private static void BuildFactoryLevel()
        {
            var zoneObject = new GameObject("Factory Spawn Zone");
            zoneObject.transform.localScale = Vector3.one * 2f;
            var zone = zoneObject.AddComponent<L08.SphereSpawnZone>();

            var level = new GameObject("Game Level").AddComponent<L08.GameLevel>();
            SetField(level, "spawnZone", zone);
        }

        private static void SetField(object target, string name, object value)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            throw new MissingFieldException(target.GetType().FullName, name);
        }
    }
}
