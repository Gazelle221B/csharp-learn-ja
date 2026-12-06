using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace CSharpLearn.HexMap.Distances
{
    // The labels use the same camera as the terrain, then draw on top of it.
    public sealed class HexSearchOverlay : MonoBehaviour
    {
        sealed class Label
        {
            public RectTransform Root;
            public RectTransform Badge;
            public TextMeshProUGUI Text;
        }

        readonly Dictionary<HexCell, Label> labels = new Dictionary<HexCell, Label>();
        HexGrid grid;
        Camera viewCamera;
        Canvas canvas;
        bool showLabels;
        public bool Visible { get; set; } = true;

        public void Initialize(HexGrid grid, Camera camera, bool labels)
        {
            this.grid = grid;
            viewCamera = camera;
            showLabels = labels;
            var canvasObject = new GameObject("Search distances", typeof(RectTransform), typeof(Canvas));
            canvasObject.transform.SetParent(transform, false);
            canvas = canvasObject.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = -1;
            grid.MapChanged += Clear;
        }

        Label GetLabel(HexCell cell)
        {
            if (labels.TryGetValue(cell, out Label label)) return label;
            var root = new GameObject("Distance " + cell.Coordinates, typeof(RectTransform));
            root.transform.SetParent(canvas.transform, false);
            var badge = new GameObject("Dark background", typeof(RectTransform), typeof(Image));
            badge.transform.SetParent(root.transform, false);
            Image image = badge.GetComponent<Image>();
            image.color = new Color(0.025f, 0.035f, 0.05f, 0.94f);
            image.raycastTarget = false;
            var textObject = new GameObject("Distance", typeof(RectTransform), typeof(TextMeshProUGUI));
            textObject.transform.SetParent(badge.transform, false);
            TextMeshProUGUI text = textObject.GetComponent<TextMeshProUGUI>();
            text.rectTransform.anchorMin = Vector2.zero;
            text.rectTransform.anchorMax = Vector2.one;
            text.rectTransform.sizeDelta = Vector2.zero;
            text.fontStyle = FontStyles.Bold;
            text.alignment = TextAlignmentOptions.Center;
            text.color = Color.white;
            text.raycastTarget = false;
            text.textWrappingMode = TextWrappingModes.NoWrap;
            label = new Label
            {
                Root = root.GetComponent<RectTransform>(),
                Badge = badge.GetComponent<RectTransform>(),
                Text = text
            };
            labels.Add(cell, label);
            return label;
        }

        internal void SetDistance(HexCell cell)
        {
            if (canvas == null) return;
            if (cell.Distance == int.MaxValue && !labels.ContainsKey(cell)) return;
            Label label = GetLabel(cell);
            label.Text.text = cell.Distance == int.MaxValue ? "" : cell.Distance.ToString();
            label.Badge.gameObject.SetActive(showLabels && cell.Distance != int.MaxValue);
        }

        void LateUpdate() => Refresh();

        public void Refresh()
        {
            if (canvas == null || viewCamera == null) return;
            canvas.enabled = Visible;
            foreach (KeyValuePair<HexCell, Label> pair in labels)
            {
                HexCell cell = pair.Key;
                if (cell == null) continue;
                Label label = pair.Value;
                Vector3 world = cell.transform.position;
                Vector3 screen = viewCamera.WorldToScreenPoint(world);
                label.Root.gameObject.SetActive(screen.z > viewCamera.nearClipPlane && screen.z < viewCamera.farClipPlane);
                RectTransformUtility.ScreenPointToLocalPointInRectangle(
                    (RectTransform)canvas.transform, screen, null, out Vector2 position);
                label.Root.anchoredPosition = position;
                Vector3 edge = viewCamera.WorldToScreenPoint(world + viewCamera.transform.right * HexMetrics.InnerRadius);
                float fontSize = Mathf.Clamp(Vector2.Distance(screen, edge) * 0.65f, 14, 30);
                label.Text.fontSize = fontSize;
                label.Badge.sizeDelta = new Vector2(fontSize * (0.68f * label.Text.text.Length + 0.5f), fontSize * 1.25f);
            }
        }

        void Clear()
        {
            foreach (Label label in labels.Values)
            {
                label.Root.gameObject.SetActive(false);
                Destroy(label.Root.gameObject);
            }
            labels.Clear();
        }

        void OnDestroy()
        {
            if (grid != null) grid.MapChanged -= Clear;
        }
    }
}
