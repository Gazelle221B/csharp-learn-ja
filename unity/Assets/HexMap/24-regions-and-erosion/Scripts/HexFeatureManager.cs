using UnityEngine;

namespace CSharpLearn.HexMap.RegionsAndErosion
{
    public sealed class HexFeatureManager : MonoBehaviour
    {
        public HexGrid Grid { get; internal set; }
        HexFeatureCatalog catalog;
        public Transform FeatureContainer { get; private set; }

        public HexMesh WallMesh { get; private set; }

        public void Initialize(HexFeatureCatalog featureCatalog, Material wallMaterial)
        {
            catalog = featureCatalog;
            var walls = new GameObject("Walls");
            walls.transform.SetParent(transform, false);
            WallMesh = walls.AddComponent<HexMesh>();
            WallMesh.Configure(false, false, false);
            walls.GetComponent<MeshRenderer>().sharedMaterial = wallMaterial;
        }

        public void Clear()
        {
            WallMesh.Clear();
            if (FeatureContainer != null)
            {
                FeatureContainer.gameObject.SetActive(false);
                if (Application.isPlaying) Destroy(FeatureContainer.gameObject);
                else DestroyImmediate(FeatureContainer.gameObject);
            }
            FeatureContainer = new GameObject("Placed Features").transform;
            FeatureContainer.SetParent(transform, false);
        }

        public void Apply()
        {
            foreach (Renderer renderer in FeatureContainer.GetComponentsInChildren<Renderer>())
            {
                Material[] materials = renderer.sharedMaterials;
                for (int i = 0; i < materials.Length; i++) materials[i] = Grid.GetFeatureMaterial(materials[i]);
                renderer.sharedMaterials = materials;
            }
            WallMesh.Apply();
        }

        public void AddFeature(HexCell cell, Vector3 position)
        {
            if (cell.IsSpecial) return;
            HexHash hash = HexMetrics.SampleHashGrid(position);
            Transform prefab = PickPrefab(catalog.Urban, cell.UrbanLevel, hash.A, hash.D);
            float usedHash = hash.A;
            Transform farm = PickPrefab(catalog.Farm, cell.FarmLevel, hash.B, hash.D);
            if (farm != null && (prefab == null || hash.B < usedHash))
            {
                prefab = farm;
                usedHash = hash.B;
            }
            Transform plant = PickPrefab(catalog.Plant, cell.PlantLevel, hash.C, hash.D);
            if (plant != null && (prefab == null || hash.C < usedHash)) prefab = plant;
            if (prefab == null) return;

            Transform instance = Instantiate(prefab, FeatureContainer, false);
            position.y += instance.localScale.y * 0.5f;
            instance.localPosition = HexMetrics.Perturb(position);
            instance.localRotation = Quaternion.Euler(0f, 360f * hash.E, 0f);
        }

        public void AddBridge(Vector3 roadCenter1, Vector3 roadCenter2)
        {
            roadCenter1 = HexMetrics.Perturb(roadCenter1);
            roadCenter2 = HexMetrics.Perturb(roadCenter2);
            Transform instance = Instantiate(catalog.Bridge, FeatureContainer, false);
            instance.localPosition = (roadCenter1 + roadCenter2) * 0.5f;
            instance.localRotation = Quaternion.LookRotation(roadCenter2 - roadCenter1);
            instance.localScale = new Vector3(1f, 1f,
                Vector3.Distance(roadCenter1, roadCenter2) / HexMetrics.BridgeDesignLength);
        }

        public void AddSpecialFeature(HexCell cell, Vector3 position)
        {
            Transform instance = Instantiate(catalog.Special[cell.SpecialIndex - 1], FeatureContainer, false);
            instance.localPosition = HexMetrics.Perturb(position);
            HexHash hash = HexMetrics.SampleHashGrid(position);
            instance.localRotation = Quaternion.Euler(0f, 360f * hash.E, 0f);
        }

        public void AddWall(EdgeVertices near, HexCell nearCell, EdgeVertices far, HexCell farCell,
            bool hasRiver, bool hasRoad)
        {
            if (!HasWallBetween(nearCell, farCell)) return;

            AddWallSegment(near.V1, far.V1, near.V2, far.V2);
            if (hasRiver || hasRoad)
            {
                AddWallCap(near.V2, far.V2);
                AddWallCap(far.V4, near.V4);
            }
            else
            {
                AddWallSegment(near.V2, far.V2, near.V3, far.V3);
                AddWallSegment(near.V3, far.V3, near.V4, far.V4);
            }
            AddWallSegment(near.V4, far.V4, near.V5, far.V5);
        }

        static bool HasWallBetween(HexCell a, HexCell b) =>
            a.Walled != b.Walled && !a.IsUnderwater && !b.IsUnderwater && a.GetEdgeType(b) != HexEdgeType.Cliff;

        public void AddWall(Vector3 a, HexCell cellA, Vector3 b, HexCell cellB, Vector3 c, HexCell cellC)
        {
            if (cellA.Walled == cellB.Walled && cellA.Walled == cellC.Walled) return;

            // The one cell with a different state is the pivot. Keep the cyclic order.
            if (cellB.Walled == cellC.Walled) AddWallCorner(a, cellA, b, cellB, c, cellC);
            else if (cellC.Walled == cellA.Walled) AddWallCorner(b, cellB, c, cellC, a, cellA);
            else AddWallCorner(c, cellC, a, cellA, b, cellB);
        }

        void AddWallCorner(Vector3 pivot, HexCell pivotCell, Vector3 left, HexCell leftCell,
            Vector3 right, HexCell rightCell)
        {
            bool hasLeftWall = HasWallBetween(pivotCell, leftCell);
            bool hasRightWall = HasWallBetween(pivotCell, rightCell);
            if (hasLeftWall && hasRightWall)
            {
                bool hasTower = leftCell.Elevation == rightCell.Elevation &&
                    HexMetrics.SampleHashGrid((pivot + left + right) / 3f).E < HexMetrics.WallTowerThreshold;
                AddWallSegment(pivot, left, pivot, right, hasTower);
            }
            else if (hasLeftWall)
            {
                if (leftCell.Elevation < rightCell.Elevation) AddWallWedge(pivot, left, right);
                else AddWallCap(pivot, left);
            }
            else if (hasRightWall)
            {
                if (rightCell.Elevation < leftCell.Elevation) AddWallWedge(right, pivot, left);
                else AddWallCap(right, pivot);
            }
        }

        void AddWallSegment(Vector3 nearLeft, Vector3 farLeft, Vector3 nearRight, Vector3 farRight,
            bool addTower = false)
        {
            nearLeft = HexMetrics.Perturb(nearLeft);
            farLeft = HexMetrics.Perturb(farLeft);
            nearRight = HexMetrics.Perturb(nearRight);
            farRight = HexMetrics.Perturb(farRight);

            Vector3 left = HexMetrics.WallLerp(nearLeft, farLeft);
            Vector3 right = HexMetrics.WallLerp(nearRight, farRight);
            Vector3 leftOffset = HexMetrics.WallThicknessOffset(nearLeft, farLeft);
            Vector3 rightOffset = HexMetrics.WallThicknessOffset(nearRight, farRight);
            Vector3 height = Vector3.up * HexMetrics.WallHeight;

            Vector3 nearBaseLeft = left - leftOffset, nearBaseRight = right - rightOffset;
            Vector3 farBaseLeft = left + leftOffset, farBaseRight = right + rightOffset;
            Vector3 nearTopLeft = nearBaseLeft + height, nearTopRight = nearBaseRight + height;
            Vector3 farTopLeft = farBaseLeft + height, farTopRight = farBaseRight + height;
            WallMesh.AddQuadUnperturbed(nearBaseLeft, nearBaseRight, nearTopLeft, nearTopRight);
            WallMesh.AddQuadUnperturbed(farBaseRight, farBaseLeft, farTopRight, farTopLeft);
            WallMesh.AddQuadUnperturbed(nearTopLeft, nearTopRight, farTopLeft, farTopRight);
            if (addTower)
            {
                Transform instance = Instantiate(catalog.WallTower, FeatureContainer, false);
                instance.localPosition = (left + right) * 0.5f;
                Vector3 direction = right - left;
                direction.y = 0f;
                instance.localRotation = Quaternion.FromToRotation(Vector3.right, direction);
            }
        }

        void AddWallCap(Vector3 near, Vector3 far)
        {
            near = HexMetrics.Perturb(near);
            far = HexMetrics.Perturb(far);
            Vector3 center = HexMetrics.WallLerp(near, far);
            Vector3 offset = HexMetrics.WallThicknessOffset(near, far);
            Vector3 height = Vector3.up * HexMetrics.WallHeight;
            WallMesh.AddQuadUnperturbed(center - offset, center + offset,
                center - offset + height, center + offset + height);
        }

        void AddWallWedge(Vector3 near, Vector3 far, Vector3 point)
        {
            near = HexMetrics.Perturb(near);
            far = HexMetrics.Perturb(far);
            point = HexMetrics.Perturb(point);
            Vector3 center = HexMetrics.WallLerp(near, far);
            Vector3 offset = HexMetrics.WallThicknessOffset(near, far);
            Vector3 height = Vector3.up * HexMetrics.WallHeight;

            point.y = center.y;
            Vector3 left = center - offset;
            Vector3 right = center + offset;
            WallMesh.AddQuadUnperturbed(left, point, left + height, point + height);
            WallMesh.AddQuadUnperturbed(point, right, point + height, right + height);
            WallMesh.AddTriangleUnperturbed(point + height, left + height, right + height);
        }

        static Transform PickPrefab(HexFeatureCollection[] collections, int level, float hash, float choice)
        {
            if (level == 0) return null;
            float[] thresholds = HexMetrics.GetFeatureThresholds(level - 1);
            for (int i = 0; i < thresholds.Length; i++)
                if (hash < thresholds[i]) return collections[i].Pick(choice);
            return null;
        }
    }
}
