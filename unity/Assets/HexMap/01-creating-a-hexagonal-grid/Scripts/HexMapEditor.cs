using TMPro;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.UI;
using UnityEngine.UI;

namespace CSharpLearn.HexMap.CreatingAHexagonalGrid
{
    [DefaultExecutionOrder(100)]
    public sealed class HexMapEditor : MonoBehaviour
    {
        public static readonly Color[] Palette = { Color.magenta, Color.yellow, Color.cyan, Color.white };
        public HexGrid Grid;
        public Camera InputCamera;
        public int SelectedColor { get; private set; }
        public int SelectedCell { get; private set; }
        TextMeshProUGUI status;
        Vector2 previousStick;
        public void SelectColor(int index)
        {
            SelectedColor = Mathf.Clamp(index, 0, Palette.Length - 1);
            UpdateStatus();
        }
        public void PaintSelected()
        {
            HexCell cell = Grid.Cells[SelectedCell];
            Grid.ColorCell(Grid.transform.TransformPoint(cell.Position), Palette[SelectedColor]);
            UpdateStatus();
        }
        void MoveSelection(int columnStep, int rowStep)
        {
            int column = Mathf.Clamp(SelectedCell % Grid.Width + columnStep, 0, Grid.Width - 1);
            int row = Mathf.Clamp(SelectedCell / Grid.Width + rowStep, 0, Grid.Height - 1);
            SelectedCell = column + row * Grid.Width;
            UpdateStatus();
        }
        void Update()
        {
            if (Grid == null || Grid.Cells == null) return;
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null)
            {
                if (keyboard.digit1Key.wasPressedThisFrame) SelectColor(0);
                if (keyboard.digit2Key.wasPressedThisFrame) SelectColor(1);
                if (keyboard.digit3Key.wasPressedThisFrame) SelectColor(2);
                if (keyboard.digit4Key.wasPressedThisFrame) SelectColor(3);
                if (keyboard.leftArrowKey.wasPressedThisFrame) MoveSelection(-1, 0);
                if (keyboard.rightArrowKey.wasPressedThisFrame) MoveSelection(1, 0);
                if (keyboard.upArrowKey.wasPressedThisFrame) MoveSelection(0, 1);
                if (keyboard.downArrowKey.wasPressedThisFrame) MoveSelection(0, -1);
                if (keyboard.spaceKey.wasPressedThisFrame) PaintSelected();
            }
            Gamepad pad = Gamepad.current;
            if (pad != null)
            {
                if (pad.leftShoulder.wasPressedThisFrame) SelectColor((SelectedColor + 3) % 4);
                if (pad.rightShoulder.wasPressedThisFrame) SelectColor((SelectedColor + 1) % 4);
                Vector2 stick = pad.leftStick.ReadValue();
                if (pad.dpad.left.wasPressedThisFrame || (stick.x < -0.6f && previousStick.x >= -0.6f)) MoveSelection(-1, 0);
                if (pad.dpad.right.wasPressedThisFrame || (stick.x > 0.6f && previousStick.x <= 0.6f)) MoveSelection(1, 0);
                if (pad.dpad.up.wasPressedThisFrame || (stick.y > 0.6f && previousStick.y <= 0.6f)) MoveSelection(0, 1);
                if (pad.dpad.down.wasPressedThisFrame || (stick.y < -0.6f && previousStick.y >= -0.6f)) MoveSelection(0, -1);
                previousStick = stick;
                if (pad.buttonSouth.wasPressedThisFrame) PaintSelected();
            }
            Mouse mouse = Mouse.current;
            if (mouse == null || !mouse.leftButton.isPressed || InputCamera == null) return;
            if (EventSystem.current != null && EventSystem.current.IsPointerOverGameObject()) return;
            Ray ray = InputCamera.ScreenPointToRay(mouse.position.ReadValue());
            if (!Physics.Raycast(ray, out RaycastHit hit) || hit.collider.gameObject != Grid.gameObject) return;
            HexCell touched = Grid.GetCell(hit.point);
            if (touched == null) return;
            SelectedCell = System.Array.IndexOf(Grid.Cells, touched);
            Grid.ColorCell(hit.point, Palette[SelectedColor]);
            UpdateStatus();
        }
        public void BuildControls()
        {
            if (EventSystem.current == null)
            {
                var eventObject = new GameObject("Hex UI Event System", typeof(EventSystem), typeof(InputSystemUIInputModule));
                eventObject.transform.SetParent(transform, false);
            }
            var canvasObject = new GameObject("Palette", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            canvasObject.transform.SetParent(transform, false);
            canvasObject.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            CanvasScaler scaler = canvasObject.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(960, 640);
            for (int index = 0; index < Palette.Length; index++)
            {
                var buttonObject = new GameObject("Color " + (index + 1), typeof(RectTransform), typeof(Image), typeof(Button));
                buttonObject.transform.SetParent(canvasObject.transform, false);
                RectTransform rect = buttonObject.GetComponent<RectTransform>();
                rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
                rect.anchoredPosition = new Vector2((index - 1.5f) * 62, 38);
                rect.sizeDelta = new Vector2(52, 40);
                buttonObject.GetComponent<Image>().color = Palette[index];
                Button button = buttonObject.GetComponent<Button>();
                // The board handles keyboard and gamepad input, including the submit buttons.
                button.navigation = new Navigation { mode = Navigation.Mode.None };
                int colorIndex = index;
                button.onClick.AddListener(() => SelectColor(colorIndex));
            }
            var statusObject = new GameObject("Selection", typeof(RectTransform), typeof(TextMeshProUGUI));
            statusObject.transform.SetParent(canvasObject.transform, false);
            RectTransform statusRect = statusObject.GetComponent<RectTransform>();
            statusRect.anchorMin = statusRect.anchorMax = new Vector2(0.5f, 0);
            statusRect.anchoredPosition = new Vector2(0, 86);
            statusRect.sizeDelta = new Vector2(900, 32);
            status = statusObject.GetComponent<TextMeshProUGUI>();
            status.fontSize = 18;
            status.alignment = TextAlignmentOptions.Center;
            status.color = Color.white;
            status.raycastTarget = false;
            UpdateStatus();
        }
        void UpdateStatus()
        {
            if (status != null) status.text = $"Cell {SelectedCell}   Color {SelectedColor + 1}   |   1-4 / LB-RB: color   Arrows / D-pad: cell   Space / A: paint";
        }
    }
}
