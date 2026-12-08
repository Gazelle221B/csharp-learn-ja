using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using GridLesson = CSharpLearn.MeshBasics.ProceduralGrid;
using CubeLesson = CSharpLearn.MeshBasics.RoundedCube;
using SphereLesson = CSharpLearn.MeshBasics.CubeSphere;
using DeformLesson = CSharpLearn.MeshBasics.MeshDeformation;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static class ScreenshotMeshBasics
    {
        private static readonly Color Blue = new Color32(86, 188, 255, 255);
        private static readonly Color Orange = new Color32(255, 174, 80, 255);
        private static readonly Color Green = new Color32(88, 232, 173, 255);
        private const float LabelScale = 0.35f;

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-procedural-grid/vertices", () => Grid("vertices"));
            yield return Shot("01-procedural-grid/winding", () => Grid("winding"));
            yield return Shot("01-procedural-grid/uv-normals", () => Grid("uv-normals"));
            yield return Shot("01-procedural-grid/gameplay", () => Grid("gameplay"));
            yield return Shot("02-rounded-cube/ring-layout", () => Cube("ring-layout"));
            yield return Shot("02-rounded-cube/rounded-normals", () => Cube("rounded-normals"));
            yield return Shot("02-rounded-cube/submeshes", () => Cube("submeshes"));
            yield return Shot("02-rounded-cube/colliders", () => Cube("colliders"));
            yield return Shot("03-cube-sphere/normalized-vs-mapped", () => Sphere("normalized-vs-mapped"));
            yield return Shot("03-cube-sphere/normals", () => Sphere("normals"));
            yield return Shot("03-cube-sphere/submeshes", () => Sphere("submeshes"));
            yield return Shot("03-cube-sphere/gameplay", () => Sphere("gameplay"));
            yield return Shot("04-mesh-deformation/force-offset", () => Deformation("force-offset"));
            yield return Shot("04-mesh-deformation/dent", () => Deformation("dent"));
            yield return Shot("04-mesh-deformation/spring-rebound", () => Deformation("spring-rebound"));
            yield return Shot("04-mesh-deformation/gameplay", () => Deformation("gameplay"));
        }

        private static Screenshot Shot(string name, Action build) =>
            new Screenshot("mesh-basics/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 5, beforePlayFrame: frame =>
                {
                    // Create runtime resources after entering Play, as the reader's helper does.
                    if (frame == 0) build();
                });

        private static void Grid(string mode)
        {
            int xSize = mode == "winding" ? 1 : mode == "gameplay" ? 10 : 4;
            int ySize = mode == "winding" ? 1 : mode == "gameplay" ? 5 : 3;
            var scene = GridLesson.ProceduralGridScene.Create(xSize, ySize);
            var mesh = scene.Grid.Mesh;
            var camera = scene.ViewCamera;
            var center = new Vector3(xSize * 0.5f, ySize * 0.5f, 0);
            Frame(camera, center + new Vector3(0, 0, -12), center,
                mode == "winding" ? 1.05f : mode == "gameplay" ? 4.8f : 2.9f);
            var vertices = mesh.vertices;
            if (mode == "vertices")
            {
                Edges(mesh, new Color(0.07f, 0.12f, 0.17f), 0.016f);
                for (int i = 0; i < vertices.Length; i++)
                {
                    var point = vertices[i] + Vector3.back * 0.06f;
                    Dot(point, 0.075f, Blue);
                    Label(point + new Vector3(0.17f, 0.22f, -0.04f), i.ToString(), camera, 0.12f);
                }
                Caption("VERTEX ARRAY  |  xSize = 4, ySize = 3",
                    "i = x + y * 5    |    20 vertices    |    24 triangles");
            }
            else if (mode == "winding")
            {
                Edges(mesh, Blue, 0.012f);
                for (int i = 0; i < vertices.Length; i++)
                {
                    Dot(vertices[i] + Vector3.back * 0.04f, 0.05f, Orange);
                    var offset = new Vector3(vertices[i].x < 0.5f ? -0.18f : 0.18f, vertices[i].y < 0.5f ? -0.18f : 0.18f, -0.08f);
                    Label(vertices[i] + offset, i.ToString(), camera, 0.10f);
                }
                int[] indices = mesh.triangles;
                for (int triangle = 0; triangle < 2; triangle++)
                {
                    var centroid = (vertices[indices[triangle * 3]] + vertices[indices[triangle * 3 + 1]]
                        + vertices[indices[triangle * 3 + 2]]) / 3;
                    for (int side = 0; side < 3; side++)
                    {
                        var start = Vector3.Lerp(centroid, vertices[indices[triangle * 3 + side]], 0.63f);
                        var end = Vector3.Lerp(centroid, vertices[indices[triangle * 3 + (side + 1) % 3]], 0.63f);
                        Arrow(start + Vector3.back * 0.06f, end + Vector3.back * 0.06f,
                            triangle == 0 ? Orange : Green, 0.012f, camera);
                    }
                }
                Caption("CLOCKWISE FROM THE VISIBLE SIDE",
                    "0, 2, 1    |    1, 2, 3    |    normal (0, 0, -1)");
            }
            else if (mode == "uv-normals")
            {
                Frame(camera, center + new Vector3(3, 2.5f, -9), center, 2.9f);
                foreach (int i in new[] { 0, 2, 4, 10, 12, 14, 15, 17, 19 })
                {
                    var point = vertices[i] + Vector3.back * 0.04f;
                    Arrow(point, point + mesh.normals[i] * 0.65f, Blue, 0.022f, camera);
                    Arrow(point, point + Vector3.right * 0.55f, Orange, 0.022f, camera);
                }
                Label(vertices[0] + new Vector3(-0.25f, -0.3f, -0.05f), "UV (0,0)", camera, 0.14f);
                Label(vertices[^1] + new Vector3(-0.4f, 0.3f, -0.05f), "UV (1,1)", camera, 0.14f);
                Caption("UV + NORMAL MAP  |  URP/Lit",
                    "Blue: normal -Z    Orange: tangent +X    tangent.w = -1");
            }
            else
                Caption("PROCEDURAL GRID  |  URP/Lit",
                    "10 x 5 quads    |    66 vertices    |    100 triangles    |    generated Base + Normal maps");
        }

        private static void Cube(string mode)
        {
            bool ring = mode == "ring-layout";
            var scene = CubeLesson.RoundedCubeScene.Create(ring ? 4 : 6, ring ? 3 : 4, ring ? 3 : 5, ring ? 0 : 1);
            var cube = scene.Cube;
            var mesh = cube.Mesh;
            var vertices = mesh.vertices;
            var center = mesh.bounds.center;
            var camera = scene.ViewCamera;
            Frame(camera, center + new Vector3(-10, 8, -12), center, ring ? 3.5f : 5.2f);
            if (ring)
            {
                cube.GetComponent<MeshRenderer>().enabled = false;
                var cubeUV = mesh.colors32;
                for (int i = 0; i < vertices.Length; i++)
                    vertices[i] = new Vector3(cubeUV[i].r, cubeUV[i].g, cubeUV[i].b);
                var layoutMesh = Object.Instantiate(mesh);
                layoutMesh.vertices = vertices;
                Edges(layoutMesh, new Color(0.25f, 0.34f, 0.43f), 0.012f, normalOffset: 0);
                Object.Destroy(layoutMesh);
                for (int i = 0; i < vertices.Length; i++)
                {
                    var point = vertices[i];
                    Color color = Mathf.Approximately(point.y, 1) ? Orange : Blue;
                    Dot(point, 0.07f, color);
                    if (Mathf.Approximately(point.y, 1))
                        Label(point + new Vector3(-0.12f, 0.18f, -0.12f), i.ToString(), camera, 0.13f);
                }
                Caption("SHELL VERTICES  |  4 x 3 x 3",
                    $"{vertices.Length} original cubeUV coordinates    |    Orange: one perimeter ring    |    caps fill the interior");
            }
            else if (mode == "rounded-normals")
            {
                var neutral = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                neutral.SetColor("_BaseColor", new Color(0.84f, 0.89f, 0.94f));
                neutral.SetFloat("_Smoothness", 0.25f);
                cube.GetComponent<MeshRenderer>().sharedMaterials = new[] { neutral, neutral, neutral };
                Edges(mesh, new Color(0.18f, 0.25f, 0.34f), 0.015f, normalOffset: 0.008f);
                var normals = mesh.normals;
                for (int i = 0; i < vertices.Length; i++)
                {
                    // Include visible faces, bevels, and corners without obscuring the surface.
                    if (i % 3 != 0 || Vector3.Dot(normals[i], camera.transform.position - vertices[i]) <= 0) continue;
                    Dot(vertices[i], 0.045f, Orange);
                    Arrow(vertices[i] + normals[i] * 0.03f, vertices[i] + normals[i] * 0.65f, Green, 0.028f, camera);
                }
                Caption("ROUNDNESS = 1  |  INNER BOX (1,1,1) TO (5,3,4)",
                    "normal = normalize(original - inner)    |    vertex = inner + normal * roundness");
            }
            else if (mode == "submeshes")
                Caption("THREE SUBMESHES  |  THREE URP LIT MATERIALS",
                    "Blue Z: color.xy    Orange X: color.yz    Teal Y: color.xz    |    each coordinate * 255");
            else
            {
                cube.GetComponent<MeshRenderer>().enabled = false;
                Edges(mesh, new Color(0.29f, 0.37f, 0.47f), 0.012f);
                foreach (var box in cube.GetComponents<BoxCollider>()) BoxWire(box);
                foreach (var capsule in cube.GetComponents<CapsuleCollider>()) CapsuleWire(capsule);
                Caption("COMPOUND COLLIDERS  |  3 BOXES + 12 CAPSULES",
                    "Box centers = (3, 2, 2.5)    |    Orange: boxes    Green: capsule edges");
            }
        }

        private static void Sphere(string mode)
        {
            var scene = SphereLesson.CubeSphereScene.Create(mode == "normals" ? 6 : mode == "normalized-vs-mapped" ? 12 : 10, 1f);
            var sphere = scene.Sphere;
            var camera = scene.ViewCamera;
            Frame(camera, new Vector3(-3, 2.3f, -6), Vector3.zero, 1.6f);
            if (mode == "normalized-vs-mapped")
            {
                Frame(camera, new Vector3(0, 2, -7), Vector3.zero, 2.05f);
                sphere.transform.position = Vector3.right * 1.15f;
                var normalized = Object.Instantiate(sphere.gameObject);
                normalized.name = "Simple normalized comparison";
                normalized.transform.position = Vector3.left * 1.15f;
                var normalizedSphere = normalized.GetComponent<SphereLesson.CubeSphere>();
                normalizedSphere.useNormalizedMapping = true;
                normalizedSphere.Generate();
                Caption("CUBE TO SPHERE  |  SAME 12 x 12 FACE GRID",
                    "Left: v.normalized                       Right: analytical mapping");
                Footer("Compare the large face-center cells and the crowded corner cells.");
            }
            else if (mode == "normals")
            {
                NeutralSurface(sphere.GetComponent<Renderer>());
                Edges(sphere.Mesh, new Color(0.16f, 0.23f, 0.31f), 0.006f, 0.005f);
                var vertices = sphere.Mesh.vertices;
                var normals = sphere.Mesh.normals;
                for (int i = 0; i < vertices.Length; i += 5)
                {
                    if (Vector3.Dot(normals[i], camera.transform.position - vertices[i]) < 1f) continue;
                    Arrow(vertices[i] + normals[i] * 0.015f, vertices[i] + normals[i] * 0.22f,
                        Green, 0.009f, camera);
                }
                Caption("RADIAL NORMALS  |  PALE SURFACE + WIREFRAME",
                    "normal = s    |    vertex = s * radius    |    |s| = 1");
                Footer("Green arrows show unit outward directions, shortened for readability.");
            }
            else if (mode == "submeshes")
            {
                Caption("THREE SUBMESHES  |  ONE SHARED SHELL",
                    "Blue: Z / xy       Orange: X / yz       Green: Y / xz");
                Footer("cubeUV stores the original integer cube coordinates in Color32.");
            }
            else
            {
                Frame(camera, new Vector3(-3.5f, 2.6f, -6), Vector3.zero, 1.5f);
                Caption("CUBE SPHERE  |  UNITY 6 + URP LIT",
                    $"radius = 1    |    {sphere.Mesh.vertexCount} vertices    |    3 submeshes");
                Footer("Analytical mapping spreads the grid across all six cube faces.");
            }
        }

        private static void Deformation(string mode)
        {
            var scene = DeformLesson.MeshDeformationScene.Create(20, 1f);
            var sphere = scene.Sphere;
            var deformer = scene.Deformer;
            var camera = scene.ViewCamera;
            scene.Input.enabled = false;
            deformer.EnsureInitialized();
            deformer.enabled = false;
            Frame(camera, new Vector3(2.7f, 1.8f, -6), Vector3.zero, 1.55f);
            var normal = new Vector3(0.22f, 0.18f, -1).normalized;
            var hitPoint = normal;
            var forcePoint = hitPoint + normal * 0.1f;
            if (mode == "force-offset")
            {
                NeutralSurface(sphere.GetComponent<Renderer>());
                Edges(sphere.Mesh, new Color(0.24f, 0.34f, 0.46f), 0.004f, 0.003f);
                // Frame the sphere's right silhouette edge-on so the 0.1 outward offset stands in empty space.
                Frame(camera, new Vector3(0.55f, 0.28f, -5.5f), new Vector3(0.55f, 0.28f, 0f), 0.92f);
                normal = new Vector3(0.95f, 0.312f, 0f).normalized;
                hitPoint = normal;
                forcePoint = hitPoint + normal * 0.1f;
                var rayStart = hitPoint + new Vector3(0.42f, 0.36f, 0f);
                Arrow(rayStart, hitPoint, Orange, 0.009f, camera);
                Dot(hitPoint, 0.022f, Blue);
                Arrow(hitPoint, forcePoint, Green, 0.009f, camera);
                Dot(forcePoint, 0.022f, Green);
                Line(hitPoint, new Vector3(0.65f, 0.13f, -1.05f), Blue, 0.005f);
                Label(new Vector3(0.47f, 0.10f, -1.08f), "hit.point", camera, 0.065f);
                Line(forcePoint, new Vector3(1.18f, 0.18f, -1.05f), Green, 0.005f);
                Label(new Vector3(1.36f, 0.15f, -1.08f), "force point", camera, 0.065f);
                Caption("FORCE OFFSET  |  OUTSIDE THE SURFACE",
                    "force point = hit.point + hit.normal * 0.1");
                Footer("Orange: camera ray       Blue: hit       Green: outward offset");
                return;
            }

            const float step = 1f / 60f;
            for (int frame = 0; frame < 24; frame++)
            {
                deformer.AddDeformingForce(forcePoint, 10f, step);
                deformer.Step(step);
            }
            var dent = (Vector3[])deformer.DisplacedVertices.Clone();
            if (mode == "spring-rebound")
            {
                for (int frame = 0; frame < 28; frame++) deformer.Step(step);
                TranslucentSurface(sphere.GetComponent<Renderer>());
                Edges(sphere.Mesh, new Color(0.16f, 0.28f, 0.42f), 0.004f, 0.002f);
                // Show deepest crater dots inside the pushed patch so nothing floats on side flanks.
                for (int i = 0; i < dent.Length; i += 5)
                {
                    if (Vector3.Distance(deformer.OriginalVertices[i], hitPoint) > 0.58f) continue;
                    Dot(dent[i], 0.014f, Orange);
                }
                Caption("SPRING REBOUND  |  28 STEPS AFTER RELEASE",
                    "springForce = 20    |    damping = 5    |    deltaTime = 1 / 60");
                Footer("Orange dots: dent before release       Green arrows: remaining displacement");
            }
            else if (mode == "dent")
            {
                Frame(camera, new Vector3(3.4f, 1.4f, -4.9f), Vector3.zero, 1.38f);
                Caption("DENT  |  FORCE APPLIED FOR 24 STEPS",
                    "force = 10    |    attenuation = 1 / (1 + distance squared)");
                Footer("Orange vertices and arrows show the inward vertex velocity.");
            }
            else
            {
                var secondPoint = new Vector3(-0.6f, -0.1f, -0.85f).normalized * 1.1f;
                for (int frame = 0; frame < 14; frame++)
                {
                    deformer.AddDeformingForce(secondPoint, 10f, step);
                    deformer.Step(step);
                }
                Frame(camera, new Vector3(2.2f, 1.35f, -6), Vector3.zero, 1.45f);
                Caption("MESH DEFORMATION  |  CLICK AND HOLD TO PUSH",
                    "Input System 1.20.1    |    springForce = 20    |    damping = 5");
                Footer("Multiple off-center pushes deform the grid and its lighting normals.");
                return;
            }
            var displaced = deformer.DisplacedVertices;
            var original = deformer.OriginalVertices;
            var velocities = deformer.VertexVelocities;
            int stride = mode == "dent" ? 11 : 17;
            for (int i = 0; i < displaced.Length; i += stride)
            {
                var delta = displaced[i] - original[i];
                if (Vector3.Distance(original[i], hitPoint) > 0.72f) continue;
                if (delta.magnitude < 0.015f || Vector3.Dot(original[i], camera.transform.position) < 1.2f) continue;
                var direction = mode == "dent"
                    ? velocities[i] * 0.22f
                    : -delta.normalized * Mathf.Clamp(delta.magnitude * 3.0f, 0.07f, 0.28f);
                direction = Vector3.ClampMagnitude(direction, 0.28f);
                if (direction.magnitude < 0.025f) continue;
                Dot(displaced[i], 0.014f, mode == "dent" ? Orange : Green);
                Arrow(displaced[i], displaced[i] + direction, mode == "dent" ? Orange : Green, 0.006f, camera);
            }
        }

        private static void NeutralSurface(Renderer renderer)
        {
            var neutral = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            neutral.SetColor("_BaseColor", new Color(0.79f, 0.85f, 0.92f));
            neutral.SetFloat("_Smoothness", 0.2f);
            renderer.sharedMaterials = new[] { neutral, neutral, neutral };
        }

        private static void TranslucentSurface(Renderer renderer)
        {
            var mat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            mat.SetColor("_BaseColor", new Color(0.55f, 0.75f, 0.95f, 0.45f));
            mat.SetFloat("_Surface", 1f);
            mat.SetFloat("_Smoothness", 0.15f);
            mat.SetOverrideTag("RenderType", "Transparent");
            mat.SetInt("_SrcBlend", (int)UnityEngine.Rendering.BlendMode.SrcAlpha);
            mat.SetInt("_DstBlend", (int)UnityEngine.Rendering.BlendMode.OneMinusSrcAlpha);
            mat.SetInt("_ZWrite", 0);
            mat.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            mat.renderQueue = (int)UnityEngine.Rendering.RenderQueue.Transparent;
            renderer.sharedMaterials = new[] { mat, mat, mat };
        }

        private static void Footer(string value)
        {
            var canvas = new GameObject("Mesh Basics footer", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var item = new GameObject("Footer", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(canvas.transform, false);
            var rect = item.GetComponent<RectTransform>();
            rect.anchorMin = Vector2.zero;
            rect.anchorMax = Vector2.right;
            rect.pivot = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(0, 24);
            rect.sizeDelta = new Vector2(-64, 60);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 21;
            text.alignment = TextAnchor.LowerCenter;
            text.color = Color.white;
            text.text = value;
        }

        private static void Frame(Camera camera, Vector3 position, Vector3 target, float size)
        {
            camera.transform.SetPositionAndRotation(position, Quaternion.LookRotation(target - position));
            camera.orthographic = true;
            camera.orthographicSize = size;
            camera.backgroundColor = new Color32(26, 36, 51, 255);
            camera.clearFlags = CameraClearFlags.SolidColor;
        }

        private static Material Unlit(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            return material;
        }

        private static void Dot(Vector3 point, float radius, Color color)
        {
            var sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            Object.Destroy(sphere.GetComponent<Collider>());
            sphere.name = "Vertex";
            sphere.transform.position = point;
            sphere.transform.localScale = Vector3.one * radius * 2;
            sphere.GetComponent<Renderer>().sharedMaterial = Unlit(color);
        }

        private static void Line(Vector3 start, Vector3 end, Color color, float width)
        {
            var line = new GameObject("Mesh annotation").AddComponent<LineRenderer>();
            line.sharedMaterial = Unlit(color);
            line.positionCount = 2;
            line.SetPositions(new[] { start, end });
            line.widthMultiplier = width;
            line.numCapVertices = 3;
        }

        private static void Arrow(Vector3 start, Vector3 end, Color color, float width, Camera camera)
        {
            Line(start, end, color, width);
            var direction = (end - start).normalized;
            var side = Vector3.Cross(direction, camera.transform.forward).normalized;
            if (side.sqrMagnitude < 0.01f) side = camera.transform.right;
            float head = Mathf.Min((end - start).magnitude * 0.25f, 0.12f);
            Line(end, end - direction * head + side * head * 0.5f, color, width);
            Line(end, end - direction * head - side * head * 0.5f, color, width);
        }

        private static void Edges(Mesh mesh, Color color, float width, float normalOffset = 0.015f)
        {
            var vertices = mesh.vertices;
            var normals = mesh.normals;
            var indices = mesh.triangles;
            var seen = new HashSet<(int, int)>();
            for (int i = 0; i < indices.Length; i += 3)
            for (int edge = 0; edge < 3; edge++)
            {
                int a = indices[i + edge], b = indices[i + (edge + 1) % 3];
                if (!seen.Add((Math.Min(a, b), Math.Max(a, b)))) continue;
                Line(vertices[a] + normals[a] * normalOffset, vertices[b] + normals[b] * normalOffset, color, width);
            }
        }

        private static void Label(Vector3 point, string value, Camera camera, float size)
        {
            float characterSize = size * LabelScale;
            var text = new GameObject("Vertex index").AddComponent<TextMesh>();
            text.transform.SetPositionAndRotation(point, camera.transform.rotation);
            text.text = value;
            text.fontSize = 48;
            text.characterSize = characterSize;
            text.anchor = TextAnchor.MiddleCenter;
            text.color = Color.white;
            var background = GameObject.CreatePrimitive(PrimitiveType.Quad);
            background.name = "Label background";
            Object.Destroy(background.GetComponent<Collider>());
            background.transform.SetParent(text.transform, false);
            background.transform.localPosition = new Vector3(0, 0, 0.02f);
            background.transform.localScale = new Vector3(
                value.Length * characterSize * 2.6f + 0.04f, characterSize * 4.5f + 0.02f, 1);
            background.GetComponent<Renderer>().sharedMaterial = Unlit(new Color32(22, 31, 45, 255));
        }

        private static void BoxWire(BoxCollider box)
        {
            var points = new Vector3[8];
            for (int i = 0; i < 8; i++)
                points[i] = box.transform.TransformPoint(box.center + Vector3.Scale(box.size * 0.5f,
                    new Vector3((i & 1) == 0 ? -1 : 1, (i & 2) == 0 ? -1 : 1, (i & 4) == 0 ? -1 : 1)));
            for (int i = 0; i < 8; i++)
            for (int axis = 1; axis <= 4; axis *= 2)
                if ((i & axis) == 0) Line(points[i], points[i | axis], Orange, 0.035f);
        }

        private static void CapsuleWire(CapsuleCollider capsule)
        {
            var axis = capsule.direction == 0 ? Vector3.right : capsule.direction == 1 ? Vector3.up : Vector3.forward;
            var u = capsule.direction == 0 ? Vector3.up : Vector3.right;
            var v = Vector3.Cross(axis, u);
            float half = Mathf.Max(0, capsule.height * 0.5f - capsule.radius);
            // Two great-circle outlines show both hemispheres and the straight section.
            foreach (var radial in new[] { u, v })
            {
                var points = new List<Vector3>();
                for (int hemisphere = 0; hemisphere < 2; hemisphere++)
                for (int step = 0; step <= 16; step++)
                {
                    float angle = (-90 + step * 180f / 16 + hemisphere * 180) * Mathf.Deg2Rad;
                    var local = capsule.center + axis * (hemisphere == 0 ? half : -half)
                        + (axis * Mathf.Cos(angle) + radial * Mathf.Sin(angle)) * capsule.radius;
                    points.Add(capsule.transform.TransformPoint(local));
                }
                for (int i = 0; i < points.Count; i++)
                    Line(points[i], points[(i + 1) % points.Count], Green, 0.025f);
            }
        }

        private static void Caption(string title, string detail)
        {
            var canvas = new GameObject("Mesh Basics caption", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var item = new GameObject("Caption", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(canvas.transform, false);
            var rect = item.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0, 1);
            rect.anchorMax = Vector2.one;
            rect.pivot = new Vector2(0.5f, 1);
            rect.anchoredPosition = new Vector2(0, -24);
            rect.sizeDelta = new Vector2(-40, 100);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 22;
            text.lineSpacing = 1.4f;
            text.alignment = TextAnchor.UpperCenter;
            text.color = Color.white;
            text.text = title + "\n" + detail;
        }
    }
}
