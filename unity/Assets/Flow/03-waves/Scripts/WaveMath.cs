using UnityEngine;

namespace CSharpLearn.Flow.Waves
{
    public static class WaveMath
    {
        public static float Speed(float wavelength) => Mathf.Sqrt(9.8f * wavelength / (2f * Mathf.PI));

        public static Vector3 Offset(Vector4 wave, Vector3 point, float time,
            ref Vector3 tangent, ref Vector3 binormal, bool sineOnly = false)
        {
            Vector2 direction = new Vector2(wave.x, wave.y).normalized;
            float k = 2f * Mathf.PI / wave.w;
            float phase = k * (direction.x * point.x + direction.y * point.z - Speed(wave.w) * time);
            float sine = Mathf.Sin(phase), cosine = Mathf.Cos(phase);
            float amplitude = wave.z / k;
            float horizontal = sineOnly ? 0f : wave.z * sine;
            tangent += new Vector3(-direction.x * direction.x * horizontal,
                direction.x * wave.z * cosine, -direction.x * direction.y * horizontal);
            binormal += new Vector3(-direction.x * direction.y * horizontal,
                direction.y * wave.z * cosine, -direction.y * direction.y * horizontal);
            return new Vector3(sineOnly ? 0f : direction.x * amplitude * cosine,
                amplitude * sine, sineOnly ? 0f : direction.y * amplitude * cosine);
        }

        public static Vector3 Evaluate(Vector3 point, float time, Vector4[] waves, out Vector3 normal)
        {
            Vector3 tangent = Vector3.right, binormal = Vector3.forward;
            Vector3 result = point;
            foreach (Vector4 wave in waves)
                result += Offset(wave, point, time, ref tangent, ref binormal);
            normal = Vector3.Cross(binormal, tangent).normalized;
            return result;
        }
    }
}
