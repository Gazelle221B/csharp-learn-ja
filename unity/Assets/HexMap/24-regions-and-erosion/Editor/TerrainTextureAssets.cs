using System;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace CSharpLearn.HexMap.RegionsAndErosion.Editor
{
    public static class TerrainTextureAssets
    {
        [MenuItem("Tools/Hex Map 20/Create Sample Terrain Textures")]
        public static void EnsureSampleAssets()
        {
            string scriptGuid = Array.Find(AssetDatabase.FindAssets("TerrainTextureAssets t:MonoScript"), guid =>
                AssetDatabase.LoadAssetAtPath<MonoScript>(AssetDatabase.GUIDToAssetPath(guid)).GetClass() == typeof(TerrainTextureAssets));
            string scriptPath = AssetDatabase.GUIDToAssetPath(scriptGuid);
            string folder = Path.GetDirectoryName(Path.GetDirectoryName(scriptPath)).Replace('\\', '/') + "/Resources/HexMapRegionsAndErosion";
            string arrayPath = folder + "/TerrainTextures.asset";

            string[] names = { "Sand", "Grass", "Slate", "Snow", "Clay" };
            const int size = 128;
            var sources = new Texture2D[names.Length];
            for (int layer = 0; layer < names.Length; layer++)
            {
                var texture = new Texture2D(size, size, TextureFormat.RGBA32, false, false);
                var values = new float[size * size];
                float average = 0f;
                for (int y = 0; y < size; y++)
                    for (int x = 0; x < size; x++)
                    {
                        float value = Pattern(x / (float)size, y / (float)size, layer);
                        values[x + y * size] = value;
                        average += value;
                    }
                average /= values.Length;
                var pixels = new Color[values.Length];
                for (int i = 0; i < pixels.Length; i++)
                {
                    Color color = HexGrid.Palette[layer] * (1f + values[i] - average);
                    color.a = 1;
                    pixels[i] = color;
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
            float fine = ValueNoise(u + 0.07f, v + 0.43f, 43, seed + 2u);
            switch (layer)
            {
                case 0:
                    // Warped wind ripples with smaller grains between the ridges.
                    float ripple = Mathf.Sin(2f * Mathf.PI * (v * 11f + u * 2f + broad * 0.85f + medium * 0.22f));
                    float rippleStrength = Mathf.Lerp(0.035f, 0.12f, medium * 0.5f + 0.5f);
                    return ripple * rippleStrength + fine * 0.15f;
                case 1:
                    return GrassBlades(u, v, seed) * 0.27f + medium * 0.045f + fine * 0.06f;
                case 2:
                    return medium * 0.18f + broad * 0.09f + fine * 0.035f - CellCracks(u, v, 6, seed) * 0.28f;
                case 3:
                    return broad * 0.025f + medium * 0.018f + fine * 0.008f;
                default:
                    float clayCracks = CellCracks(u + broad * 0.035f, v + medium * 0.035f, 12, seed);
                    return medium * 0.05f + fine * 0.20f - clayCracks * (0.13f + medium * 0.10f);
            }
        }

        // Scatter short blades with varied positions, slants and lengths in a repeating field.
        static float GrassBlades(float u, float v, uint seed)
        {
            const int frequency = 26;
            float x = u * frequency, y = v * frequency;
            int ix = Mathf.FloorToInt(x), iy = Mathf.FloorToInt(y);
            float blades = 0f;
            for (int dy = -1; dy <= 1; dy++)
                for (int dx = -1; dx <= 1; dx++)
                {
                    int cx = ix + dx, cy = iy + dy;
                    float bladeX = x - (cx + 0.5f + Lattice(cx, cy, frequency, seed) * 0.42f);
                    float bladeY = y - (cy + 0.5f + Lattice(cx, cy, frequency, seed + 1u) * 0.42f);
                    float slant = 0.30f + Lattice(cx, cy, frequency, seed + 2u) * 0.65f;
                    float length = 0.26f + Lattice(cx, cy, frequency, seed + 3u) * 0.10f;
                    float across = (bladeX - bladeY * slant) / 0.17f;
                    float along = bladeY / length;
                    blades = Mathf.Max(blades, 1f - Mathf.SmoothStep(0f, 1f, across * across + along * along));
                }
            return blades;
        }

        // Jittered cell centers repeat across the border; close distances mark a crack.
        static float CellCracks(float u, float v, int frequency, uint seed)
        {
            float x = u * frequency, y = v * frequency;
            int ix = Mathf.FloorToInt(x), iy = Mathf.FloorToInt(y);
            float nearest = float.MaxValue, second = float.MaxValue;
            for (int dy = -1; dy <= 1; dy++)
                for (int dx = -1; dx <= 1; dx++)
                {
                    int cx = ix + dx, cy = iy + dy;
                    float px = cx + 0.5f + Lattice(cx, cy, frequency, seed) * 0.35f;
                    float py = cy + 0.5f + Lattice(cx, cy, frequency, seed + 17u) * 0.35f;
                    float distance = (x - px) * (x - px) + (y - py) * (y - py);
                    if (distance < nearest)
                    {
                        second = nearest;
                        nearest = distance;
                    }
                    else second = Mathf.Min(second, distance);
                }
            float edge = Mathf.Sqrt(second) - Mathf.Sqrt(nearest);
            return 1f - Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.025f, 0.11f, edge));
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
