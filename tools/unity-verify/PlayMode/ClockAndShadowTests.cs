using System;
using System.Collections;
using System.Reflection;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using Clock = CatlikeBasics.ClockDemo.Clock;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        private const string PointShader = "Graph/Point URP";
        private const string Point3DShader = "Graph/Point URP 3D";

        [UnityTest]
        public IEnumerator 第01章_正面から見て時計の針が時計回りを向く()
        {
            var camera = CreateCamera(new Vector3(0f, 0f, -16f), Vector3.zero, 5.5f);
            CreateLight(new Vector3(30f, 20f, 0f));
            var clockObject = CreateObject("時計");
            var dial = CreateSolidMaterial(new Color(0.72f, 0.76f, 0.8f));
            var marks = CreateSolidMaterial(new Color(0.13f, 0.17f, 0.24f));
            var red = CreateSolidMaterial(new Color(0.8f, 0.06f, 0.04f));

            var face = CreatePrimitive(PrimitiveType.Cylinder);
            face.transform.SetParent(clockObject.transform, false);
            face.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            face.transform.localScale = new Vector3(10f, 0.2f, 10f);
            face.GetComponent<Renderer>().sharedMaterial = dial;

            for (var hour = 0; hour < 12; hour++)
            {
                var angle = hour * Mathf.PI / 6f;
                var mark = CreateClockPart(clockObject.transform, new Vector3(0.35f, 0.7f, 0.1f),
                    new Vector3(4f * Mathf.Sin(angle), 4f * Mathf.Cos(angle), -0.25f), marks);
                mark.localRotation = Quaternion.Euler(0f, 0f, -30f * hour);
            }

            var hourHand = CreateClockHand(clockObject.transform, "時針", new Vector3(0.3f, 2.5f, 0.1f),
                new Vector3(0f, 0.75f, -0.25f), marks);
            var minuteHand = CreateClockHand(clockObject.transform, "分針", new Vector3(0.2f, 4f, 0.1f),
                new Vector3(0f, 1f, -0.35f), marks);
            var secondHand = CreateClockHand(clockObject.transform, "秒針", new Vector3(0.1f, 5f, 0.1f),
                new Vector3(0f, 1.25f, -0.45f), red);
            var clock = clockObject.AddComponent<Clock>();
            SetField(clock, "hoursPivot", hourHand.parent);
            SetField(clock, "minutesPivot", minuteHand.parent);
            SetField(clock, "secondsPivot", secondHand.parent);

            yield return WaitForRendering();
            // 最後の描画直前の Update を挟むように計測し、秒針の時刻差も許容する。
            var before = DateTime.Now;
            yield return null;
            var elapsed = DateTime.Now - before;
            var sample = before.TimeOfDay + TimeSpan.FromTicks(elapsed.Ticks / 2);

            var pixels = Capture(camera, "01-clock");
            AssertRendered(pixels, 10000);
            AssertClockHand(camera, hourHand, sample, 12 * 3600, elapsed, "時針");
            AssertClockHand(camera, minuteHand, sample, 3600, elapsed, "分針");
            AssertClockHand(camera, secondHand, sample, 60, elapsed, "秒針");
        }

        [UnityTest]
        public IEnumerator 第02章_PointURPが床に影を落とし自身も影を受ける() =>
            AssertPointShadows(PointShader, "02", screenSpace: false);

        [UnityTest]
        public IEnumerator 第02章_PointURPがスクリーンスペースの影を受ける() =>
            AssertPointShadows(PointShader, "02", screenSpace: true);

        [UnityTest]
        public IEnumerator 第03章_PointURP3Dが床に影を落とし自身も影を受ける() =>
            AssertPointShadows(Point3DShader, "03", screenSpace: false);

        [UnityTest]
        public IEnumerator 第03章_PointURP3Dがスクリーンスペースの影を受ける() =>
            AssertPointShadows(Point3DShader, "03", screenSpace: true);

        [Test]
        public void 第02章_PointURPのSRPバッチャー互換性を確認する() =>
            AssertSrpBatcherCompatibility(PointShader);

        [Test]
        public void 第03章_PointURP3DのSRPバッチャー互換性を確認する() =>
            AssertSrpBatcherCompatibility(Point3DShader);

        private Material CreateSolidMaterial(Color color)
        {
            var material = CreateMaterial("Universal Render Pipeline/Lit");
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0f);
            return material;
        }

        private Transform CreateClockPart(Transform parent, Vector3 scale, Vector3 position, Material material)
        {
            var part = CreatePrimitive(PrimitiveType.Cube);
            part.transform.SetParent(parent, false);
            part.transform.localScale = scale;
            part.transform.localPosition = position;
            part.GetComponent<Renderer>().sharedMaterial = material;
            return part.transform;
        }

        private Transform CreateClockHand(Transform parent, string name, Vector3 scale, Vector3 position,
            Material material)
        {
            var pivot = CreateObject(name).transform;
            pivot.SetParent(parent, false);
            return CreateClockPart(pivot, scale, position, material);
        }

        private static void AssertClockHand(Camera camera, Transform hand, TimeSpan sample, int secondsPerTurn,
            TimeSpan elapsed, string label)
        {
            var tip = hand.TransformPoint(Vector3.up * 0.5f);
            var pivot = hand.parent.position;
            var direction = (Vector2)(camera.WorldToScreenPoint(tip) - camera.WorldToScreenPoint(pivot));
            var angle = (float)((sample.TotalSeconds % secondsPerTurn) * 2d * Math.PI / secondsPerTurn);
            var expected = new Vector2(Mathf.Sin(angle), Mathf.Cos(angle));
            var tolerance = 0.35f + (float)Math.Abs(elapsed.TotalSeconds) * 180f / secondsPerTurn;
            Assert.That(Vector2.Angle(direction, expected), Is.LessThan(tolerance),
                $"{label}の先端は、12 時を上、3 時を右とする時刻の方向に一致する必要があります。");
        }

        private IEnumerator AssertPointShadows(string shaderName, string chapter, bool screenSpace)
        {
            var camera = CreateCamera(new Vector3(0f, 3.4f, -7f), new Vector3(0f, 0.45f, 0f), 1.7f);
            if (screenSpace)
            {
                var cameraData = camera.GetUniversalAdditionalCameraData();
                cameraData.SetRenderer(1);
                cameraData.requiresDepthOption = CameraOverrideOption.On;
            }
            var light = CreateLight(new Vector3(55f, 0f, 0f));
            var pointMaterial = CreateMaterial(shaderName);
            var floor = CreatePrimitive(PrimitiveType.Cube);
            floor.transform.position = new Vector3(0f, -0.06f, 0f);
            floor.transform.localScale = new Vector3(4.4f, 0.12f, 3.2f);
            var floorRenderer = floor.GetComponent<Renderer>();
            floorRenderer.sharedMaterial = CreateSolidMaterial(new Color(0.75f, 0.75f, 0.75f));
            floorRenderer.shadowCastingMode = ShadowCastingMode.Off;

            const float casterHeight = 0.95f;
            const float casterZ = -0.45f;
            var lightRay = light.transform.forward;
            var landingZ = casterZ - casterHeight * lightRay.z / lightRay.y;
            var floorShadowPosition = new Vector3(0.65f, 0.001f, landingZ);
            var receiverTop = new Vector3(-0.65f, 0.09f, landingZ + 0.09f * lightRay.z / lightRay.y);
            var receiver = CreatePrimitive(PrimitiveType.Cube);
            receiver.transform.position = receiverTop - Vector3.up * 0.04f;
            receiver.transform.localScale = new Vector3(0.32f, 0.08f, 0.34f);
            var receiverRenderer = receiver.GetComponent<Renderer>();
            receiverRenderer.sharedMaterial = pointMaterial;
            receiverRenderer.shadowCastingMode = ShadowCastingMode.Off;

            var casters = new Renderer[2];
            for (var index = 0; index < casters.Length; index++)
            {
                var caster = CreatePrimitive(PrimitiveType.Cube);
                caster.transform.position = new Vector3(index == 0 ? -0.65f : 0.65f, casterHeight, casterZ);
                caster.transform.localScale = Vector3.one * 0.48f;
                casters[index] = caster.GetComponent<Renderer>();
                casters[index].sharedMaterial = pointMaterial;
                casters[index].shadowCastingMode = ShadowCastingMode.Off;
            }

            yield return WaitForRendering();
            var unshadowed = Capture(camera);
            foreach (var caster in casters) caster.shadowCastingMode = ShadowCastingMode.On;
            yield return WaitForRendering();
            var pixels = Capture(camera, $"{chapter}-{(screenSpace ? "screen-shadows" : "shadows")}");
            AssertRendered(pixels, 5000);
            if (screenSpace)
                Assert.That(ScreenShadowResolve.LastResolvedCamera, Is.SameAs(camera),
                    "検証カメラでスクリーンスペースの影テクスチャが生成される必要があります。");

            var floorShadow = SampleLuminance(camera, pixels, floorShadowPosition);
            var floorLit = SampleLuminance(camera, pixels, floorShadowPosition + Vector3.right * 0.62f);
            var floorBefore = SampleLuminance(camera, unshadowed, floorShadowPosition);
            var receiverBefore = SampleLuminance(camera, unshadowed, receiverTop);
            var receiverAfter = SampleLuminance(camera, pixels, receiverTop);
            TestContext.WriteLine($"床 {floorBefore:F1} → {floorShadow:F1}、点のない床 {floorLit:F1}、" +
                $"教材シェーダーの受影面 {receiverBefore:F1} → {receiverAfter:F1}");
            Assert.That(floorShadow, Is.LessThan(Mathf.Min(floorBefore, floorLit) - 16f),
                "点が落とす影で、床は点のない場所より暗くなる必要があります。");
            Assert.That(receiverAfter, Is.LessThan(receiverBefore - 12f),
                "教材シェーダーで描いた面は、点の影を受けて暗くなる必要があります。");
        }

        private static float SampleLuminance(Camera camera, Color32[] pixels, Vector3 worldPosition)
        {
            var screen = camera.WorldToScreenPoint(worldPosition);
            var sum = 0f;
            for (var y = (int)screen.y - 2; y <= (int)screen.y + 2; y++)
            {
                for (var x = (int)screen.x - 2; x <= (int)screen.x + 2; x++)
                {
                    var pixel = pixels[y * Width + x];
                    sum += 0.2126f * pixel.r + 0.7152f * pixel.g + 0.0722f * pixel.b;
                }
            }
            return sum / 25f;
        }

        private static void AssertSrpBatcherCompatibility(string shaderName)
        {
            var shader = Shader.Find(shaderName);
            Assert.That(shader, Is.Not.Null, $"シェーダー「{shaderName}」が見つかりません。");
            const BindingFlags flags = BindingFlags.Static | BindingFlags.NonPublic | BindingFlags.Public;
            var compatibility = typeof(ShaderUtil).GetMethod("GetSRPBatcherCompatibilityCode", flags, null,
                new[] { typeof(Shader), typeof(int) }, null);
            if (compatibility == null)
            {
                const string reason = "この Unity Editor では SRP Batcher 互換性の調査 API を利用できません。";
                TestContext.WriteLine(reason);
                Assert.Ignore(reason);
            }

            int code;
            try
            {
                code = (int)compatibility.Invoke(null, new object[] { shader, 0 });
            }
            catch (Exception exception) when (exception is MemberAccessException or TargetInvocationException)
            {
                var reason = $"SRP Batcher 互換性の調査 API を呼び出せません ({exception.GetBaseException().GetType().Name})。";
                TestContext.WriteLine(reason);
                Assert.Ignore(reason);
                return;
            }

            var issue = typeof(ShaderUtil).GetMethod("GetSRPBatcherCompatibilityIssueReason", flags, null,
                new[] { typeof(Shader), typeof(int), typeof(int) }, null);
            var detail = code == 0 ? "" : issue?.Invoke(null, new object[] { shader, 0, code });
            Assert.That(code, Is.Zero, $"{shaderName} は SRP Batcher に対応していません。{detail}");
        }
    }
}
