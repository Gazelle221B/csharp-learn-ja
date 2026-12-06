using System;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace CSharpLearn.HexMap.TerrainTextures.Editor
{
    public static class TerrainTextureAssets
    {
        [MenuItem("Tools/Hex Map 14/Create Sample Terrain Textures")]
        public static void EnsureSampleAssets()
        {
            string scriptGuid = Array.Find(AssetDatabase.FindAssets("TerrainTextureAssets t:MonoScript"), guid =>
                AssetDatabase.LoadAssetAtPath<MonoScript>(AssetDatabase.GUIDToAssetPath(guid)).GetClass() == typeof(TerrainTextureAssets));
            string scriptPath = AssetDatabase.GUIDToAssetPath(scriptGuid);
            string folder = Path.GetDirectoryName(Path.GetDirectoryName(scriptPath)).Replace('\\', '/') + "/Resources/HexMapTerrainTextures";
            string arrayPath = folder + "/TerrainTextures.asset";

            string[] names = { "Sand", "Grass", "Slate", "Snow", "Clay" };
            var sources = new Texture2D[names.Length];
            for (int layer = 0; layer < names.Length; layer++)
            {
                var texture = new Texture2D(64, 64, TextureFormat.RGBA32, false, false);
                var pixels = new Color[64 * 64];
                for (int y = 0; y < 64; y++)
                    for (int x = 0; x < 64; x++)
                    {
                        float value = Pattern(x / 64f, y / 64f, layer);
                        Color color = HexGrid.Palette[layer] * value;
                        color.a = 1;
                        pixels[x + y * 64] = color;
                    }
                texture.SetPixels(pixels);
                texture.Apply();
                string file = folder + "/" + names[layer] + ".png";
                File.WriteAllBytes(file, texture.EncodeToPNG());
                UnityEngine.Object.DestroyImmediate(texture);
                AssetDatabase.ImportAsset(file, ImportAssetOptions.ForceSynchronousImport);
                var importer = (TextureImporter)AssetImporter.GetAtPath(file);
                importer.textureCompression = TextureImporterCompression.Uncompressed;
                importer.isReadable = true;
                importer.sRGBTexture = true;
                importer.wrapMode = TextureWrapMode.Repeat;
                importer.SaveAndReimport();
                sources[layer] = AssetDatabase.LoadAssetAtPath<Texture2D>(file);
            }
            Texture2DArray array = TextureArrayWizard.CreateArray(sources);
            Texture2DArray existing = AssetDatabase.LoadAssetAtPath<Texture2DArray>(arrayPath);
            if (existing == null) AssetDatabase.CreateAsset(array, arrayPath);
            else
            {
                EditorUtility.CopySerialized(array, existing);
                EditorUtility.SetDirty(existing);
                UnityEngine.Object.DestroyImmediate(array);
            }
            AssetDatabase.SaveAssets();
        }
        static float Pattern(float u, float v, int layer)
        {
            uint seed = (uint)(layer + 1) * 7919u;
            float broad = ValueNoise(u + 0.13f, v + 0.27f, 3, seed);
            float medium = ValueNoise(u + 0.39f, v + 0.11f, 7, seed + 1u);
            float fine = ValueNoise(u + 0.07f, v + 0.43f, 19, seed + 2u);
            switch (layer)
            {
                case 0: return 0.94f + broad * 0.12f + fine * 0.035f;
                case 1: return 0.94f + medium * 0.15f + fine * 0.06f;
                case 2: return 0.94f + Mathf.Clamp(broad * 2f, -1f, 1f) * 0.12f + fine * 0.025f;
                case 3: return 0.98f + broad * 0.025f + medium * 0.02f;
                default: return 0.94f + broad * 0.08f + medium * 0.08f + fine * 0.025f;
            }
        }

        // The lattice wraps on both axes, so the samples meet across the image border.
        static float ValueNoise(float u, float v, int frequency, uint seed)
        {
            float x = u * frequency, y = v * frequency;
            int ix = Mathf.FloorToInt(x), iy = Mathf.FloorToInt(y);
            float tx = x - ix, ty = y - iy;
            tx = tx * tx * tx * (tx * (tx * 6f - 15f) + 10f);
            ty = ty * ty * ty * (ty * (ty * 6f - 15f) + 10f);
            float bottom = Mathf.Lerp(Lattice(ix, iy, frequency, seed), Lattice(ix + 1, iy, frequency, seed), tx);
            float top = Mathf.Lerp(Lattice(ix, iy + 1, frequency, seed), Lattice(ix + 1, iy + 1, frequency, seed), tx);
            return Mathf.Lerp(bottom, top, ty);
        }

        static float Lattice(int x, int y, int frequency, uint seed)
        {
            x = (x % frequency + frequency) % frequency;
            y = (y % frequency + frequency) % frequency;
            unchecked
            {
                uint hash = (uint)x * 374761393u + (uint)y * 668265263u + seed;
                hash = (hash ^ (hash >> 13)) * 1274126177u;
                hash ^= hash >> 16;
                return (hash & 0xffffu) / 32767.5f - 1f;
            }
        }
    }
}
