using System.Collections.Generic;
using UnityEngine;
using L08 = CSharpLearn.ProceduralMeshes.Lesson08;
using L09 = CSharpLearn.ProceduralMeshes.Lesson09;
using L10 = CSharpLearn.ProceduralMeshes.Lesson10;

namespace UnityVerify
{
    internal static partial class ScreenshotProceduralMeshes
    {
        internal static IEnumerable<Screenshot> PlanGeodesicSpheres()
        {
            yield return Shot("09-geodesic-octasphere/normalized-distribution", () => GeodesicDistribution(false));
            yield return Shot("09-geodesic-octasphere/geodesic-distribution", () => GeodesicDistribution(true));
            yield return Shot("09-geodesic-octasphere/uv-checker", GeodesicUV);
            yield return Shot("09-geodesic-octasphere/seam-basis", GeodesicBasis);
            yield return Shot("10-icosphere/icosahedron", Icosahedron);
            yield return Shot("10-icosphere/normalized-subdivision", () => IcosaSubdivision(false));
            yield return Shot("10-icosphere/geodesic-subdivision", () => IcosaSubdivision(true));
            yield return Shot("10-icosphere/position-surface", IcosaSurface);
        }

        private static void GeodesicDistribution(bool geodesic)
        {
            var mesh = geodesic ? L09.ProceduralMesh.Build(6) : L08.ProceduralMesh.Build(6);
            // 同じ解像度・材質・視点で、角の近くの頂点間隔を比較する。
            SphereCamera(true);
            var material = ScreenshotScene.Material("Universal Render Pipeline/Unlit", "PMGeodesicDistribution");
            material.SetColor("_BaseColor", new Color32(231, 221, 188, 255));
            Display(mesh, geodesic ? "GeodesicDistribution" : "NormalizedDistribution", material, true);
            VertexMarkers(mesh, false);
            Caption(geodesic ? "Geodesic octasphere   |   Resolution 6   |   equal-angle meridians and rows"
                : "Normalized octasphere   |   Resolution 6   |   compare spacing near corners");
        }

        private static void GeodesicUV()
        {
            var mesh = L09.ProceduralMesh.Build(8);
            SphereCamera(true);
            Display(mesh, "GeodesicUV", CheckerMaterial(), true);
            Caption("Geodesic octasphere   |   latitude / longitude UV   |   seam and pole copies retained");
        }

        private static void GeodesicBasis()
        {
            var mesh = L09.ProceduralMesh.Build(2);
            SphereCamera(true);
            Display(mesh, "GeodesicBasis", CheckerMaterial(), true);
            VertexMarkers(mesh, true);
            BasisArrows(mesh, true);
            Caption("Geodesic octasphere   |   blue: outward normal   |   orange: pole tangents");
        }

        private static Material IcosaMaterial(bool cubeMap)
        {
            var material = ScreenshotScene.Material("ProceduralMeshes/Icosphere/Position URP", "PMIcosa" + cubeMap);
            material.SetColor("_BaseColor", new Color32(231, 221, 188, 255));
            if (cubeMap)
            {
                material.SetTexture("_CubeMap", SphereCubeTexture());
                material.SetFloat("_UseCubeMap", 1f);
                material.EnableKeyword("_CUBE_MAP");
            }
            return material;
        }

        private static void Icosahedron()
        {
            var mesh = L10.ProceduralMesh.Build(1);
            SphereCamera();
            SphereDisplay(mesh, "Icosahedron", IcosaMaterial(false), true);
            VertexMarkers(mesh, false);
            Caption($"Resolution 1   |   {mesh.vertexCount} shared vertices   |   20 triangles   |   5 strips of 4 faces");
        }

        private static void IcosaSubdivision(bool geodesic)
        {
            var mesh = L10.ProceduralMesh.Build(6, geodesic);
            SphereCamera(true);
            SphereDisplay(mesh, geodesic ? "GeodesicIcosaSubdivision" : "NormalizedIcosaSubdivision", IcosaMaterial(false), true);
            VertexMarkers(mesh, false);
            Caption(geodesic ? "Geodesic icosphere   |   Resolution 6   |   equal-angle edges and rows"
                : "Normalized icosphere   |   Resolution 6   |   compare spacing near corners");
        }

        private static void IcosaSurface()
        {
            var mesh = L10.ProceduralMesh.Build(12, true);
            SphereCamera();
            SphereDisplay(mesh, "GeodesicIcosaSurface", IcosaMaterial(true), false);
            Caption("Geodesic icosphere   |   position-only vertices   |   cube-map direction from position");
        }
    }
}
