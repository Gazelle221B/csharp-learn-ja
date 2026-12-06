using UnityEngine;

namespace CSharpLearn.HexMap.TerrainFeatures
{
    public sealed class HexFeatureManager : MonoBehaviour
    {
        HexFeatureCatalog catalog;
        public Transform FeatureContainer { get; private set; }

        public void Initialize(HexFeatureCatalog featureCatalog) => catalog = featureCatalog;

        public void Clear()
        {
            if (FeatureContainer != null)
            {
                FeatureContainer.gameObject.SetActive(false);
                if (Application.isPlaying) Destroy(FeatureContainer.gameObject);
                else DestroyImmediate(FeatureContainer.gameObject);
            }
            FeatureContainer = new GameObject("Placed Features").transform;
            FeatureContainer.SetParent(transform, false);
        }

        public void AddFeature(HexCell cell, Vector3 position)
        {
            HexHash hash = HexMetrics.SampleHashGrid(position);
            Transform prefab = PickPrefab(catalog.Urban, cell.UrbanLevel, hash.A, hash.D);
            float usedHash = hash.A;
            Transform farm = PickPrefab(catalog.Farm, cell.FarmLevel, hash.B, hash.D);
            if (farm != null && (prefab == null || hash.B < usedHash))
            {
                prefab = farm;
                usedHash = hash.B;
            }
            Transform plant = PickPrefab(catalog.Plant, cell.PlantLevel, hash.C, hash.D);
            if (plant != null && (prefab == null || hash.C < usedHash)) prefab = plant;
            if (prefab == null) return;

            Transform instance = Instantiate(prefab, FeatureContainer, false);
            position.y += instance.localScale.y * 0.5f;
            instance.localPosition = HexMetrics.Perturb(position);
            instance.localRotation = Quaternion.Euler(0f, 360f * hash.E, 0f);
        }

        static Transform PickPrefab(HexFeatureCollection[] collections, int level, float hash, float choice)
        {
            if (level == 0) return null;
            float[] thresholds = HexMetrics.GetFeatureThresholds(level - 1);
            for (int i = 0; i < thresholds.Length; i++)
                if (hash < thresholds[i]) return collections[i].Pick(choice);
            return null;
        }
    }
}
