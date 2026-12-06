using NUnit.Framework;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using H = CSharpLearn.HexMap.Irregularity;

namespace UnityVerify
{
    public sealed class HexMap04Tests
    {
        GameObject owner;
        Texture2D noise;

        Texture2D ConstantNoise(Color sample)
        {
            noise = new Texture2D(2, 2, TextureFormat.RGBAFloat, false, true);
            noise.wrapMode = TextureWrapMode.Repeat;
            noise.SetPixels(new[] { sample, sample, sample, sample });
            noise.Apply();
            return noise;
        }

        H.HexGrid Grid(int width = 2, int height = 1, Texture2D source = null)
        {
            owner = new GameObject("Hex Map 04 test");
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(width, height, null, source);
            return grid;
        }

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }

        [Test]
        public void HM04_読み取り可能な繰返しのノイズ画像を色変換せずに読む()
        {
            H.HexGrid grid = Grid();
            Assert.That(grid.NoiseTexture.isReadable, Is.True);
            Assert.That(grid.NoiseTexture.wrapModeU, Is.EqualTo(TextureWrapMode.Repeat));
            Assert.That(grid.NoiseTexture.wrapModeV, Is.EqualTo(TextureWrapMode.Repeat));
            Assert.That(GraphicsFormatUtility.IsSRGBFormat(grid.NoiseTexture.graphicsFormat), Is.False);
            Assert.That(grid.NoiseTexture.mipmapCount, Is.EqualTo(1));
            Vector4 first = H.HexMetrics.SampleNoise(new Vector3(20, 0, 30));
            Vector4 repeat = H.HexMetrics.SampleNoise(new Vector3(20 + 1f / 0.003f, 99, 30));
            Assert.That((first - repeat).magnitude, Is.LessThan(0.00001f));
        }

        [Test]
        public void HM04_ノイズ四分の三と四分の一で横に二ずれ高さはセルごとに揃う()
        {
            Grid(1, 1, ConstantNoise(new Color(0.75f, 0.25f, 0.25f, 1)));
            Vector3 point = H.HexMetrics.Perturb(new Vector3(10, 6, 20));
            Assert.That(point, Is.EqualTo(new Vector3(12, 6, 18)));
            H.HexCell cell = owner.GetComponent<H.HexGrid>().Cells[0];
            cell.Elevation = 2;
            Assert.That(cell.Position.y, Is.EqualTo(5.25f));
            owner.GetComponent<H.HexGrid>().Refresh();
            foreach (Vector3 vertex in owner.GetComponent<H.HexGrid>().Mesh.vertices)
                Assert.That(vertex.y, Is.EqualTo(5.25f));
        }

        [Test]
        public void HM04_辺を三等分して一セル十八枚と二セルの坂三十枚を作る()
        {
            H.EdgeVertices edge = new H.EdgeVertices(Vector3.zero, new Vector3(9, 0, 0));
            Assert.That(edge.V2.x, Is.EqualTo(3));
            Assert.That(edge.V3.x, Is.EqualTo(6));
            H.HexGrid grid = Grid(2, 1, ConstantNoise(new Color(0.5f, 0.5f, 0.5f, 1)));
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(120));
            // 平らなとき: 十八枚×2セル + 橋六枚 = 42枚。番号は三角形一枚に3つで126。
            Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(126));
            grid.Cells[1].Elevation = 1;
            grid.Refresh();
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(168));
            // 坂にしたとき: 十八枚×2セル + 坂三十枚 = 66枚。番号は198。
            Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(198));
        }

        [Test]
        public void HM04_境界点はずらした崖の両端を結ぶ線の三分の一に置く()
        {
            H.HexGrid grid = Grid(2, 2);
            grid.Cells[0].Color = Color.red;
            grid.Cells[2].Color = Color.green;
            grid.Cells[2].Elevation = 1;
            grid.Cells[1].Color = Color.blue;
            grid.Cells[1].Elevation = 3;
            grid.Refresh();
            Vector3 begin = grid.Cells[0].Position + H.HexMetrics.GetSecondSolidCorner(H.HexDirection.NE);
            Vector3 right = begin + H.HexMetrics.GetBridge(H.HexDirection.E);
            right.y = grid.Cells[1].Position.y;
            Vector3 expected = Vector3.Lerp(H.HexMetrics.Perturb(begin), H.HexMetrics.Perturb(right), 1f / 3f);
            Color boundary = Color.Lerp(Color.red, Color.blue, 1f / 3f);
            Vector3[] positions = grid.Mesh.vertices;
            Color[] colors = grid.Mesh.colors;
            int found = 0;
            for (int i = 0; i < positions.Length; i++)
            {
                if ((colors[i] - boundary).maxColorComponent > 0.00001f || (boundary - colors[i]).maxColorComponent > 0.00001f) continue;
                Assert.That(Vector3.Distance(positions[i], expected), Is.LessThan(0.0001f));
                found++;
            }
            Assert.That(found, Is.EqualTo(6));
        }

        [Test]
        public void HM04_再編集しても同じ場所の頂点は動き直さず当たり判定が合う()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].Elevation = 2;
            grid.Refresh();
            Vector3[] before = grid.Mesh.vertices;
            grid.Cells[1].Color = Color.red;
            grid.Refresh();
            Assert.That(grid.Mesh.vertices, Is.EqualTo(before));
            Physics.SyncTransforms();
            Vector3 center = H.HexMetrics.Perturb(grid.Cells[0].Position);
            Assert.That(grid.GetComponent<MeshCollider>().Raycast(new Ray(center + Vector3.up * 100, Vector3.down), out RaycastHit hit, 200), Is.True);
            Assert.That(hit.point.y, Is.EqualTo(grid.Cells[0].Position.y).Within(0.001f));
            Assert.That(grid.GetCell(hit.point), Is.SameAs(grid.Cells[0]));
        }

        [Test]
        public void HM04_別の盤を作ったあとも元の盤のノイズを使って再描画する()
        {
            H.HexGrid first = Grid(1, 1, ConstantNoise(new Color(0.75f, 0.25f, 0.25f, 1)));
            Vector3[] before = first.Mesh.vertices;
            var otherObject = new GameObject("Second grid");
            var neutral = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            try
            {
                neutral.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 1));
                neutral.Apply();
                otherObject.AddComponent<H.HexGrid>().Initialize(1, 1, null, neutral);
                first.Refresh();
                Assert.That(first.Mesh.vertices, Is.EqualTo(before));
                first.Cells[0].Elevation = 2;
                Assert.That(first.Cells[0].Position.y, Is.EqualTo(5.25f));
            }
            finally
            {
                Object.DestroyImmediate(otherObject);
                Object.DestroyImmediate(neutral);
            }
        }
    }
}
