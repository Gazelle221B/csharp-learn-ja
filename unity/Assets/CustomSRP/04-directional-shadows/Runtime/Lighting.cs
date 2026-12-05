using UnityEngine;

namespace CSharpLearn.CustomSRP.DirectionalShadows
{
    public static class Lighting
    {
        public static float DiffuseFactor(Vector3 normal, Vector3 towardLight) =>
            Mathf.Clamp01(Vector3.Dot(normal.normalized, towardLight.normalized));

        public static Vector3 Evaluate(Vector3 baseColor, float metallic, float smoothness,
            Vector3 normal, Vector3 towardLight, Vector3 towardCamera, Vector3 lightColor)
        {
            Vector3 halfVector = (towardLight.normalized + towardCamera.normalized).normalized;
            float roughness = Mathf.Pow(1f - smoothness, 2f);
            float roughness2 = Mathf.Pow(Mathf.Max(roughness, 0.0078125f), 2f);
            float nh2 = Mathf.Pow(Mathf.Clamp01(Vector3.Dot(normal.normalized, halfVector)), 2f);
            float lh2 = Mathf.Pow(Mathf.Clamp01(Vector3.Dot(towardLight.normalized, halfVector)), 2f);
            float d2 = Mathf.Pow(nh2 * (roughness2 - 1f) + 1.00001f, 2f);
            float strength = roughness2 / (d2 * Mathf.Max(0.1f, lh2) * (roughness * 4f + 2f));
            Vector3 diffuse = baseColor * (0.96f * (1f - metallic));
            Vector3 specular = Vector3.Lerp(Vector3.one * 0.04f, baseColor, metallic);
            return Vector3.Scale(diffuse + specular * strength, lightColor) * DiffuseFactor(normal, towardLight);
        }
    }
}
