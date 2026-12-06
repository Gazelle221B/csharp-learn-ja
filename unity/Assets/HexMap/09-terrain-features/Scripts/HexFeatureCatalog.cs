using System;
using UnityEngine;

namespace CSharpLearn.HexMap.TerrainFeatures
{
    [Serializable]
    public struct HexFeatureCollection
    {
        [SerializeField] Transform[] prefabs;

        public Transform Pick(float choice) => prefabs[(int)(choice * prefabs.Length)];
    }

    [CreateAssetMenu(menuName = "Hex Map/Terrain Features/Feature Catalog")]
    public sealed class HexFeatureCatalog : ScriptableObject
    {
        [SerializeField] HexFeatureCollection[] urban;
        [SerializeField] HexFeatureCollection[] farm;
        [SerializeField] HexFeatureCollection[] plant;

        public HexFeatureCollection[] Urban => urban;
        public HexFeatureCollection[] Farm => farm;
        public HexFeatureCollection[] Plant => plant;
    }
}
