using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace CSharpLearn.HexMap.Wrapping
{
    // The labels use the same camera as the terrain, then draw on top of it.
    public sealed class HexSearchOverlay : MonoBehaviour
    {
        sealed class Label
        {
            public RectTransform Root;
            public RectTransform Badge;
            public TextMeshProUGUI Text;
            public HexSearchHighlight Highlight;
        }

        readonly Dictionary<HexCell, Label> labels = new Dictionary<HexCell, Label>();
        HexGrid grid;
        Camera viewCamera;
        Canvas canvas;
        bool showLabels;
        HexUnit selectedUnit;
        HexCell editedCell;
        HexSearchHighlight movingSelection, editSelection;

        public void SetEditedCell(HexCell cell) => editedCell = cell;

        internal void SetSelectedUnit(HexUnit unit) => selectedUnit = unit;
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
            movingSelection = CreateMarker("Moving unit selection", new Color(0.26f, 0.76f, 1f));
            editSelection = CreateMarker("Edited cell selection", new Color(1f, 0.86f, 0.36f));
            grid.MapChanged += Clear;
        }

        HexSearchHighlight CreateMarker(string name, Color color)
        {
            var marker = new GameObject(name, typeof(RectTransform), typeof(HexSearchHighlight));
            marker.transform.SetParent(canvas.transform, false);
            var highlight = marker.GetComponent<HexSearchHighlight>();
            highlight.raycastTarget = false;
            highlight.color = color;
            marker.SetActive(false);
            return highlight;
        }

        Label GetLabel(HexCell cell)
        {
            if (labels.TryGetValue(cell, out Label label)) return label;
            var root = new GameObject("Distance " + cell.Coordinates, typeof(RectTransform));
            root.transform.SetParent(canvas.transform, false);
            var outline = new GameObject("Path outline", typeof(RectTransform), typeof(HexSearchHighlight));
            outline.transform.SetParent(root.transform, false);
            HexSearchHighlight highlight = outline.GetComponent<HexSearchHighlight>();
            highlight.raycastTarget = false;
            highlight.rectTransform.sizeDelta = new Vector2(100, 100);
            highlight.color = Color.clear;
            var badge = new GameObject("Dark background", typeof(RectTransform), typeof(Image));
            badge.transform.SetParent(root.transform, false);
            badge.SetActive(false);
            Image image = badge.GetComponent<Image>();
            image.color = new Color(0.025f, 0.035f, 0.05f, 0.94f);
            image.raycastTarget = false;
            var textObject = new GameObject("Distance", typeof(RectTransform), typeof(TextMeshProUGUI));
            textObject.transform.SetParent(badge.transform, false);
            TextMeshProUGUI text = textObject.GetComponent<TextMeshProUGUI>();
            text.rectTransform.anchorMin = Vector2.zero;
            text.rectTransform.anchorMax = Vector2.one;
            text.rectTransform.sizeDelta = Vector2.zero;
            text.text = "";
            text.fontStyle = FontStyles.Bold;
            text.alignment = TextAlignmentOptions.Center;
            text.color = Color.white;
            text.raycastTarget = false;
            text.textWrappingMode = TextWrappingModes.NoWrap;
            label = new Label
            {
                Root = root.GetComponent<RectTransform>(),
                Badge = badge.GetComponent<RectTransform>(),
                Text = text,
                Highlight = highlight
            };
            labels.Add(cell, label);
            return label;
        }

        internal void SetLabel(HexCell cell, string text)
        {
            if (canvas == null || cell == null) return;
            if (text == null && !labels.ContainsKey(cell)) return;
            Label label = GetLabel(cell);
            label.Text.text = text ?? "";
            label.Badge.gameObject.SetActive(showLabels && !string.IsNullOrEmpty(text));
        }

        internal void SetHighlight(HexCell cell, Color color)
        {
            if (canvas == null) return;
            if (color.a == 0 && !labels.ContainsKey(cell)) return;
            GetLabel(cell).Highlight.color = color;
        }

        void LateUpdate() => Refresh();

        public void Refresh()
        {
            if (canvas == null || viewCamera == null) return;
            canvas.enabled = Visible || editedCell != null;
            RefreshMarker(movingSelection, Visible && selectedUnit != null && selectedUnit.IsTraveling,
                selectedUnit != null ? selectedUnit.transform.position : default, 0.7f);
            RefreshMarker(editSelection, grid.EditMode && editedCell != null,
                editedCell != null ? grid.GetDisplayedPosition(editedCell) : default, 1f);
            foreach (KeyValuePair<HexCell, Label> pair in labels)
            {
                HexCell cell = pair.Key;
                if (cell == null) continue;
                Label label = pair.Value;
                Vector3 world = grid.GetDisplayedPosition(cell);
                Vector3 screen = viewCamera.WorldToScreenPoint(world);
                label.Root.gameObject.SetActive(Visible && (grid.EditMode || cell.IsExplored) &&
                    screen.z > viewCamera.nearClipPlane && screen.z < viewCamera.farClipPlane);
                RectTransformUtility.ScreenPointToLocalPointInRectangle(
                    (RectTransform)canvas.transform, screen, null, out Vector2 position);
                label.Root.anchoredPosition = position;
                Vector3 edge = viewCamera.WorldToScreenPoint(world + viewCamera.transform.right * HexMetrics.InnerRadius);
                float fontSize = Mathf.Clamp(Vector2.Distance(screen, edge) * 0.65f, 14, 30);
                label.Text.fontSize = fontSize;
                label.Badge.sizeDelta = new Vector2(fontSize * (0.68f * label.Text.text.Length + 0.5f), fontSize * 1.25f);
                Vector2 outlineSize = Vector2.zero;
                for (int corner = 0; corner < 6; corner++)
                {
                    Vector3 localCorner = HexMetrics.GetFirstSolidCorner((HexDirection)corner);
                    Vector3 cornerWorld = world + grid.transform.TransformVector(localCorner);
                    Vector3 cornerScreen = viewCamera.WorldToScreenPoint(cornerWorld);
                    RectTransformUtility.ScreenPointToLocalPointInRectangle(
                        (RectTransform)canvas.transform, cornerScreen, null, out Vector2 cornerPosition);
                    label.Highlight.Corners[corner] = cornerPosition - position;
                    Vector2 point = label.Highlight.Corners[corner];
                    outlineSize = Vector2.Max(outlineSize, new Vector2(Mathf.Abs(point.x), Mathf.Abs(point.y)) * 2);
                }
                label.Highlight.rectTransform.sizeDelta = outlineSize + new Vector2(10, 10);
                label.Highlight.SetVerticesDirty();
            }
        }

        void RefreshMarker(HexSearchHighlight marker, bool visible, Vector3 world, float scale)
        {
            marker.gameObject.SetActive(visible);
            if (!visible) return;
            Vector3 screen = viewCamera.WorldToScreenPoint(world);
            if (screen.z <= viewCamera.nearClipPlane || screen.z >= viewCamera.farClipPlane)
            {
                marker.gameObject.SetActive(false);
                return;
            }
            RectTransformUtility.ScreenPointToLocalPointInRectangle(
                (RectTransform)canvas.transform, screen, null, out Vector2 position);
            marker.rectTransform.anchoredPosition = position;
            Vector2 size = Vector2.zero;
            for (int corner = 0; corner < 6; corner++)
            {
                Vector3 offset = HexMetrics.GetFirstSolidCorner((HexDirection)corner) * scale;
                Vector3 cornerWorld = world + grid.transform.TransformVector(offset);
                Vector3 cornerScreen = viewCamera.WorldToScreenPoint(cornerWorld);
                RectTransformUtility.ScreenPointToLocalPointInRectangle(
                    (RectTransform)canvas.transform, cornerScreen, null, out Vector2 point);
                marker.Corners[corner] = point - position;
                Vector2 extent = marker.Corners[corner];
                size = Vector2.Max(size, new Vector2(Mathf.Abs(extent.x), Mathf.Abs(extent.y)) * 2f);
            }
            marker.rectTransform.sizeDelta = size + Vector2.one * 10f;
            marker.SetVerticesDirty();
        }

        void Clear()
        {
            foreach (Label label in labels.Values)
            {
                label.Root.gameObject.SetActive(false);
                Destroy(label.Root.gameObject);
            }
            labels.Clear();
            editedCell = null;
        }

        void OnDestroy()
        {
            if (grid != null) grid.MapChanged -= Clear;
        }
    }

}
