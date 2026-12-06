using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.PointAndSpotShadows
{
    public sealed class MeshBall : MonoBehaviour
    {
        public const int InstanceCount = 1023;
        public Mesh Mesh;
        public Material Material;
        public int Seed = 221;
        readonly Matrix4x4[] matrices = new Matrix4x4[InstanceCount];
        readonly Vector4[] colors = new Vector4[InstanceCount];
        public IReadOnlyList<Matrix4x4> Matrices => matrices;
        public IReadOnlyList<Vector4> Colors => colors;
        MaterialPropertyBlock properties;

        void Awake()
        {
            Random.State previous = Random.state;
            try
            {
                Random.InitState(Seed);
                for (int i = 0; i < InstanceCount; i++)
                {
                    matrices[i] = Matrix4x4.TRS(Random.insideUnitSphere * 5f,
                        Random.rotation, Vector3.one * Random.Range(0.1f, 0.3f));
                    colors[i] = new Vector4(Random.value, Random.value, Random.value, 1);
                }
            }
            finally { Random.state = previous; }
            properties = new MaterialPropertyBlock();
            properties.SetVectorArray("_BaseColor", colors);
            RefreshLightProbes();
        }

        // Call again after moving the instances or loading different baked lighting.
        public void RefreshLightProbes()
        {
            if (properties == null) return;
            var positions = new Vector3[InstanceCount];
            for (int i = 0; i < InstanceCount; i++)
                positions[i] = matrices[i].GetColumn(3);
            var probes = new SphericalHarmonicsL2[InstanceCount];
            var occlusion = new Vector4[InstanceCount];
            LightProbes.CalculateInterpolatedLightAndOcclusionProbes(positions, probes, occlusion);
            properties.CopySHCoefficientArraysFrom(probes);
            properties.CopyProbeOcclusionArrayFrom(occlusion);
        }

        void Update()
        {
            if (Mesh == null || Material == null) return;
            var parameters = new RenderParams(Material) {
                matProps = properties,
                layer = gameObject.layer,
                shadowCastingMode = ShadowCastingMode.On,
                receiveShadows = true,
                lightProbeUsage = LightProbeUsage.CustomProvided
            };
            Graphics.RenderMeshInstanced(parameters, Mesh, 0, matrices);
        }
    }
}
