using System;
using UnityEditor;
using UnityEngine;

namespace CSharpLearn.HexMap.RegionsAndErosion.Editor
{
    public sealed class TextureArrayWizard : ScriptableWizard
    {
        public Texture2D[] textures = Array.Empty<Texture2D>();

        [MenuItem("Assets/Create/Hex Map 20/Texture Array")]
        static void Open() => DisplayWizard<TextureArrayWizard>("Create Terrain Texture Array", "Create");

        public static Texture2DArray CreateArray(Texture2D[] sources)
        {
            if (sources == null || sources.Length == 0 || sources[0] == null)
                throw new ArgumentException("Assign at least one readable texture.", nameof(sources));
            Texture2D first = sources[0];
            foreach (Texture2D source in sources)
                if (source == null || !source.isReadable || source.width != first.width || source.height != first.height)
                    throw new ArgumentException("All textures must be readable and have the same width and height.", nameof(sources));
            // RGBA32 makes the asset independent of the source import compression.
            var array = new Texture2DArray(first.width, first.height, sources.Length, TextureFormat.RGBA32, true, false)
            {
                name = "Terrain Textures",
                filterMode = FilterMode.Trilinear,
                wrapMode = TextureWrapMode.Repeat,
                anisoLevel = 4
            };
            for (int layer = 0; layer < sources.Length; layer++) array.SetPixels(sources[layer].GetPixels(), layer);
            array.Apply(true, false);
            return array;
        }

        void OnWizardCreate()
        {
            string path = EditorUtility.SaveFilePanelInProject("Save Terrain Texture Array", "TerrainTextures", "asset", "Choose the array asset location.");
            if (string.IsNullOrEmpty(path)) return;
            Texture2DArray array = CreateArray(textures);
            AssetDatabase.CreateAsset(array, path);
            AssetDatabase.SaveAssets();
        }
    }
}
