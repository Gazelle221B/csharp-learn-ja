using System;
using System.IO;
using TMPro;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.UI;
using UnityEngine.UI;
namespace CSharpLearn.HexMap.Wrapping
{
    [DefaultExecutionOrder(100)]
    public sealed class HexMapEditor : MonoBehaviour
    {
        public HexGrid Grid;
        public HexGameUI GameUI { get; private set; }
        public Camera InputCamera;
        public HexMapMenu Menu { get; private set; }
        public void ResetSelection()
        {
            SelectedCell = 0;
            Grid.GetComponent<HexSearchOverlay>()?.SetEditedCell(null);
            GameUI?.ClearSelection();
            ResetDrag();
            Grid.Search.Clear();
            UpdateStatus();
        }
        internal void ResetDrag()
        {
            previousCell = null;
            isDrag = false;
        }
        public int SelectedColor { get; private set; }
        public int SelectedCell { get; internal set; }
        public int ActiveElevation { get; private set; }
        public int BrushSize { get; private set; }
        public bool EditMode { get; private set; } = true;
        public bool GridVisible { get; private set; }
        Toggle editToggle, gridToggle;

        public void SetEditMode(bool editing)
        {
            EditMode = editing;
            Grid.SetEditMode(editing);
            GameUI?.ClearSelection();
            ResetDrag();
            Grid.Search.Clear();
            HexSearchOverlay overlay = Grid.GetComponent<HexSearchOverlay>();
            if (overlay != null)
            {
                overlay.Visible = true;
                if (!editing) overlay.SetEditedCell(null);
            }
            editToggle?.SetIsOnWithoutNotify(editing);
            UpdateStatus();
        }

        public void SetGridVisible(bool visible)
        {
            GridVisible = visible;
            Grid.SetGridVisible(visible);
            gridToggle?.SetIsOnWithoutNotify(visible);
        }

        public void CreateUnit()
        {
            if (!EditMode || Menu?.IsOpen == true) return;
            Grid.CreateUnit(Grid.Cells[SelectedCell], UnityEngine.Random.Range(0f, 360f));
            UpdateStatus();
        }
        public void DestroyUnit()
        {
            if (!EditMode || Menu?.IsOpen == true) return;
            Grid.Cells[SelectedCell].Unit?.Die();
            UpdateStatus();
        }
        void ClearSearch() { GameUI.ClearSelection(); UpdateStatus(); }
        public enum OptionalToggle { Ignore, Yes, No }
        public OptionalToggle RiverMode { get; private set; }
        public OptionalToggle RoadMode { get; private set; }
        public OptionalToggle WalledMode { get; private set; }

        public void SetWalledMode(int mode)
        {
            WalledMode = (OptionalToggle)Mathf.Clamp(mode, 0, 2);
            UpdateStatus();
        }
        public void SetRoadMode(int mode)
        {
            RoadMode = (OptionalToggle)Mathf.Clamp(mode, 0, 2);
            UpdateStatus();
        }
        HexCell previousCell;
        bool isDrag;
        HexDirection dragDirection;
        public void SetRiverMode(int mode)
        {
            RiverMode = (OptionalToggle)Mathf.Clamp(mode, 0, 2);
            UpdateStatus();
        }
        public void DragEdit(HexCell previous, HexCell current)
        {
            isDrag = false;
            if (previous != null && current != null && previous != current)
            {
                for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
                    if (previous.GetNeighbor(d) == current)
                    {
                        isDrag = true;
                        dragDirection = d;
                        break;
                    }
            }
            EditCells(current);
        }
        Slider brushSlider;
        public void SetBrushSize(float size)
        {
            BrushSize = Mathf.Clamp((int)size, 0, 4);
            if (brushSlider != null) brushSlider.SetValueWithoutNotify(BrushSize);
            UpdateStatus();
        }
        bool applyColor = true, applyElevation = true;
        Toggle colorToggle, elevationToggle;
        public bool ApplyColor
        {
            get => applyColor;
            set
            {
                applyColor = value;
                if (colorToggle != null) colorToggle.SetIsOnWithoutNotify(value);
                UpdateStatus();
            }
        }
        public bool ApplyElevation
        {
            get => applyElevation;
            set
            {
                applyElevation = value;
                if (elevationToggle != null) elevationToggle.SetIsOnWithoutNotify(value);
                UpdateStatus();
            }
        }
        Slider elevationSlider;
        TextMeshProUGUI status;
        Vector2 previousStick;
        public void SelectColor(int index)
        {
            SelectedColor = Mathf.Clamp(index, 0, HexGrid.Palette.Count - 1);
            UpdateStatus();
        }
        public void SetElevation(float elevation)
        {
            ActiveElevation = Mathf.Clamp(Mathf.RoundToInt(elevation), -4, 10);
            if (elevationSlider != null) elevationSlider.SetValueWithoutNotify(ActiveElevation);
            UpdateStatus();
        }
        public void EditCell(HexCell center) => EditCells(center);
        public void EditCells(HexCell center)
        {
            if (center == null || Menu?.IsOpen == true) return;
            int centerX = center.Coordinates.X;
            int centerZ = center.Coordinates.Z;
            for (int r = 0, z = centerZ - BrushSize; z <= centerZ; z++, r++)
                for (int x = centerX - r; x <= centerX + BrushSize; x++)
                    ApplyToCell(Grid.GetCell(new HexCoordinates(x, z)));
            for (int r = 0, z = centerZ + BrushSize; z > centerZ; z--, r++)
                for (int x = centerX - BrushSize; x <= centerX + r; x++)
                    ApplyToCell(Grid.GetCell(new HexCoordinates(x, z)));
            UpdateStatus();
        }
        void ApplyToCell(HexCell cell)
        {
            if (cell == null) return;
            if (ApplyColor) cell.TerrainTypeIndex = SelectedColor;
            if (ApplyElevation) cell.Elevation = ActiveElevation;
            if (ApplyWaterLevel) cell.WaterLevel = ActiveWaterLevel;
            if (ApplySpecialIndex) cell.SpecialIndex = ActiveSpecialIndex;
            if (ApplyUrbanLevel) cell.UrbanLevel = ActiveUrbanLevel;
            if (ApplyFarmLevel) cell.FarmLevel = ActiveFarmLevel;
            if (ApplyPlantLevel) cell.PlantLevel = ActivePlantLevel;
            if (WalledMode != OptionalToggle.Ignore) cell.Walled = WalledMode == OptionalToggle.Yes;
            if (RiverMode == OptionalToggle.No) cell.RemoveRiver();
            else if (isDrag && RiverMode == OptionalToggle.Yes)
                cell.GetNeighbor(dragDirection.Opposite())?.SetOutgoingRiver(dragDirection);
            if (RoadMode == OptionalToggle.No) cell.RemoveRoads();
            else if (isDrag && RoadMode == OptionalToggle.Yes)
                cell.GetNeighbor(dragDirection.Opposite())?.AddRoad(dragDirection);
            UpdateStatus();
        }
        public void PaintSelected()
        {
            if (Menu?.IsOpen == true) return;
            HexCell cell = Grid.Cells[SelectedCell];
            if (!EditMode)
            {
                GameUI.SelectUnit(cell);
                return;
            }
            Grid.GetComponent<HexSearchOverlay>()?.SetEditedCell(cell);
            DragEdit(previousCell, cell);
            previousCell = cell;
            UpdateStatus();
        }
        void MoveSelection(int columnStep, int rowStep)
        {
            int column = SelectedCell % Grid.Width + columnStep;
            if (!Grid.Wrapping) column = Mathf.Clamp(column, 0, Grid.Width - 1);
            int row = Mathf.Clamp(SelectedCell / Grid.Width + rowStep, 0, Grid.Height - 1);
            SelectedCell = Grid.GetCell(column, row).Index;
            if (EditMode) Grid.GetComponent<HexSearchOverlay>()?.SetEditedCell(Grid.Cells[SelectedCell]);
            if (EditMode && (Keyboard.current?.spaceKey.isPressed == true || Gamepad.current?.buttonSouth.isPressed == true)) PaintSelected();
            if (!EditMode) GameUI?.PreviewPath(Grid.Cells[SelectedCell]);
            UpdateStatus();
        }
        void Update()
        {
            if (Grid == null || Grid.Cells == null || Menu?.IsOpen == true) return;
            Gamepad pad = Gamepad.current;
            if (Keyboard.current?.tabKey.wasPressedThisFrame == true ||
                pad != null && pad.rightStickButton.isPressed && pad.buttonWest.wasPressedThisFrame)
            {
                if (pad?.rightStickButton.isPressed == true) padModifierUsed = true;
                SetEditMode(!EditMode);
                return;
            }
            bool climateFromPad = pad != null && pad.rightStickButton.isPressed && pad.leftStickButton.wasPressedThisFrame;
            if (Keyboard.current?.kKey.wasPressedThisFrame == true || climateFromPad)
            {
                if (climateFromPad) padModifierUsed = true;
                Menu?.OpenClimate(focusControls: true);
                return;
            }
            bool newMapFromPad = pad != null && pad.rightStickButton.isPressed && pad.startButton.wasPressedThisFrame;
            if (Keyboard.current?.nKey.wasPressedThisFrame == true || newMapFromPad)
            {
                if (newMapFromPad) padModifierUsed = true;
                Menu?.OpenNew();
                return;
            }
            ReadMapFileInput();
            if (Menu?.IsOpen == true) return;
            if (!EditMode)
            {
                ReadNavigationInput();
                return;
            }
            ReadFeatureInput();
            bool wallPad = Gamepad.current is Gamepad padForWall &&
                padForWall.rightStickButton.isPressed && padForWall.rightShoulder.wasPressedThisFrame;
            if (wallPad) padModifierUsed = true;
            if (Keyboard.current?.f4Key.wasPressedThisFrame == true || wallPad)
                SetWalledMode(((int)WalledMode + 1) % 3);
            ReadWaterInput();
            Keyboard keyboard = Keyboard.current;
            bool unitKey = keyboard?.uKey.wasPressedThisFrame == true;
            bool unitPad = pad?.buttonEast.wasPressedThisFrame == true;
            if (unitKey || unitPad)
            {
                if (unitKey && EventSystem.current != null && EventSystem.current.IsPointerOverGameObject()) return;
                if (unitKey && Mouse.current != null && InputCamera != null)
                {
                    HexCell hovered = Grid.GetCell(InputCamera.ScreenPointToRay(Mouse.current.position.ReadValue()));
                    if (hovered == null) return;
                    SelectedCell = Array.IndexOf(Grid.Cells, hovered);
                }
                if (keyboard?.shiftKey.isPressed == true || pad?.leftTrigger.isPressed == true) DestroyUnit();
                else CreateUnit();
                return;
            }
            if (Mouse.current?.leftButton.isPressed != true && keyboard?.spaceKey.isPressed != true && Gamepad.current?.buttonSouth.isPressed != true) previousCell = null;
            if (keyboard != null)
            {
                if (keyboard.tKey.wasPressedThisFrame) SetRoadMode(((int)RoadMode + 1) % 3);
                if (keyboard.rKey.wasPressedThisFrame) SetRiverMode(((int)RiverMode + 1) % 3);
                if (keyboard.leftBracketKey.wasPressedThisFrame) SetBrushSize(BrushSize - 1);
                if (keyboard.rightBracketKey.wasPressedThisFrame) SetBrushSize(BrushSize + 1);
                if (keyboard.lKey.wasPressedThisFrame) SetGridVisible(!GridVisible);
                if (keyboard.minusKey.wasPressedThisFrame) SetElevation(ActiveElevation - 1);
                if (keyboard.equalsKey.wasPressedThisFrame) SetElevation(ActiveElevation + 1);
                if (keyboard.cKey.wasPressedThisFrame) ApplyColor = !ApplyColor;
                if (keyboard.hKey.wasPressedThisFrame) ApplyElevation = !ApplyElevation;
                if (keyboard.digit1Key.wasPressedThisFrame) SelectColor(0);
                if (keyboard.digit2Key.wasPressedThisFrame) SelectColor(1);
                if (keyboard.digit3Key.wasPressedThisFrame) SelectColor(2);
                if (keyboard.digit4Key.wasPressedThisFrame) SelectColor(3);
                if (keyboard.digit5Key.wasPressedThisFrame) SelectColor(4);
                if (keyboard.leftArrowKey.wasPressedThisFrame) MoveSelection(-1, 0);
                if (keyboard.rightArrowKey.wasPressedThisFrame) MoveSelection(1, 0);
                if (keyboard.upArrowKey.wasPressedThisFrame) MoveSelection(0, 1);
                if (keyboard.downArrowKey.wasPressedThisFrame) MoveSelection(0, -1);
                if (keyboard.spaceKey.wasPressedThisFrame) PaintSelected();
            }
            if (pad != null)
            {
                if (pad.selectButton.wasPressedThisFrame) SetRoadMode(((int)RoadMode + 1) % 3);
                if (pad.startButton.wasPressedThisFrame) SetGridVisible(!GridVisible);
                if (pad.leftStickButton.wasPressedThisFrame) SetBrushSize((BrushSize + 1) % 5);
                if (!pad.rightStickButton.isPressed)
                {
                    if (pad.leftTrigger.wasPressedThisFrame) SetElevation(ActiveElevation - 1);
                    if (pad.rightTrigger.wasPressedThisFrame) SetElevation(ActiveElevation + 1);
                }
                if (pad.buttonWest.wasPressedThisFrame && !pad.rightStickButton.isPressed) ApplyColor = !ApplyColor;
                if (pad.buttonNorth.wasPressedThisFrame && !pad.rightStickButton.isPressed) ApplyElevation = !ApplyElevation;
                if (pad.leftShoulder.wasPressedThisFrame && !pad.rightStickButton.isPressed) SelectColor((SelectedColor + HexGrid.Palette.Count - 1) % HexGrid.Palette.Count);
                if (pad.rightShoulder.wasPressedThisFrame && !pad.rightStickButton.isPressed) SelectColor((SelectedColor + 1) % HexGrid.Palette.Count);
                Vector2 stick = pad.leftStick.ReadValue();
                if (!pad.rightStickButton.isPressed && (pad.dpad.left.wasPressedThisFrame || (stick.x < -0.6f && previousStick.x >= -0.6f))) MoveSelection(-1, 0);
                if (!pad.rightStickButton.isPressed && (pad.dpad.right.wasPressedThisFrame || (stick.x > 0.6f && previousStick.x <= 0.6f))) MoveSelection(1, 0);
                if (!pad.rightStickButton.isPressed && (pad.dpad.up.wasPressedThisFrame || (stick.y > 0.6f && previousStick.y <= 0.6f))) MoveSelection(0, 1);
                if (!pad.rightStickButton.isPressed && (pad.dpad.down.wasPressedThisFrame || (stick.y < -0.6f && previousStick.y >= -0.6f))) MoveSelection(0, -1);
                previousStick = stick;
                if (pad.buttonSouth.wasPressedThisFrame) PaintSelected();
            }
            Mouse mouse = Mouse.current;
            if (mouse == null || !mouse.leftButton.isPressed || InputCamera == null) return;
            if (EventSystem.current != null && EventSystem.current.IsPointerOverGameObject()) { previousCell = null; return; }
            Ray ray = InputCamera.ScreenPointToRay(mouse.position.ReadValue());
            if (!Physics.Raycast(ray, out RaycastHit hit) || hit.collider.GetComponentInParent<HexGrid>() != Grid) { previousCell = null; return; }
            HexCell touched = Grid.GetCell(hit.point);
            if (touched == null) { previousCell = null; return; }
            SelectedCell = System.Array.IndexOf(Grid.Cells, touched);
            Grid.GetComponent<HexSearchOverlay>()?.SetEditedCell(touched);
            DragEdit(previousCell, touched);
            previousCell = touched;
            UpdateStatus();
        }
        void ReadNavigationInput()
        {
            Keyboard keyboard = Keyboard.current;
            Gamepad pad = Gamepad.current;
            if (pad == null || pad.rightStickButton.wasReleasedThisFrame) padModifierUsed = false;
            if (keyboard?.lKey.wasPressedThisFrame == true || pad?.startButton.wasPressedThisFrame == true)
                SetGridVisible(!GridVisible);
            if (keyboard?.leftArrowKey.wasPressedThisFrame == true || pad?.dpad.left.wasPressedThisFrame == true) MoveSelection(-1, 0);
            if (keyboard?.rightArrowKey.wasPressedThisFrame == true || pad?.dpad.right.wasPressedThisFrame == true) MoveSelection(1, 0);
            if (keyboard?.upArrowKey.wasPressedThisFrame == true || pad?.dpad.up.wasPressedThisFrame == true) MoveSelection(0, 1);
            if (keyboard?.downArrowKey.wasPressedThisFrame == true || pad?.dpad.down.wasPressedThisFrame == true) MoveSelection(0, -1);
            Vector2 stick = pad != null ? pad.leftStick.ReadValue() : Vector2.zero;
            if (stick.x < -0.6f && previousStick.x >= -0.6f) MoveSelection(-1, 0);
            if (stick.x > 0.6f && previousStick.x <= 0.6f) MoveSelection(1, 0);
            if (stick.y > 0.6f && previousStick.y <= 0.6f) MoveSelection(0, 1);
            if (stick.y < -0.6f && previousStick.y >= -0.6f) MoveSelection(0, -1);
            previousStick = stick;
            if (keyboard?.spaceKey.wasPressedThisFrame == true || pad?.buttonSouth.wasPressedThisFrame == true)
                GameUI.SelectUnit(Grid.Cells[SelectedCell]);
            if (keyboard?.enterKey.wasPressedThisFrame == true || pad?.buttonEast.wasPressedThisFrame == true)
                GameUI.MoveSelectedUnit();
            UpdateStatus();
        }

        public void BuildControls()
        {
            GameUI = Grid.gameObject.AddComponent<HexGameUI>();
            GameUI.Grid = Grid;
            GameUI.InputCamera = InputCamera;
            GameUI.Editor = this;
            GameUI.Changed += UpdateStatus;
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
            scaler.screenMatchMode = CanvasScaler.ScreenMatchMode.Expand;

            var panel = new GameObject("Editing controls", typeof(RectTransform), typeof(Image));
            RectTransform panelRect = panel.GetComponent<RectTransform>();
            panelRect.SetParent(canvasObject.transform, false);
            panelRect.anchorMin = Vector2.zero;
            panelRect.anchorMax = Vector2.right;
            panelRect.pivot = new Vector2(0.5f, 0);
            panelRect.sizeDelta = new Vector2(0, 216);
            panel.GetComponent<Image>().color = new Color(0.055f, 0.08f, 0.12f);
            for (int index = 0; index < HexGrid.Palette.Count; index++)
            {
                var buttonObject = new GameObject("Terrain " + (index + 1), typeof(RectTransform), typeof(Image), typeof(Button));
                buttonObject.transform.SetParent(panelRect, false);
                RectTransform rect = buttonObject.GetComponent<RectTransform>();
                rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
                rect.anchoredPosition = new Vector2((index - (HexGrid.Palette.Count - 1) * 0.5f) * 44 - 355, 46);
                rect.sizeDelta = new Vector2(36, 24);
                buttonObject.GetComponent<Image>().color = HexGrid.Palette[index];
                Button button = buttonObject.GetComponent<Button>();
                // The board handles keyboard and gamepad input, including the submit buttons.
                button.navigation = new Navigation { mode = Navigation.Mode.None };
                int colorIndex = index;
                button.onClick.AddListener(() => SelectColor(colorIndex));
            }
            Menu = canvasObject.AddComponent<HexMapMenu>();
            Menu.Initialize(this);
            Grid.MapChanged += ResetSelection;
            BuildMapFileControls(panelRect);
            BuildElevationControls(panelRect);
            BuildBrushControls(panelRect);
            BuildModeControls(panelRect, "River", 91, SetRiverMode);
            BuildModeControls(panelRect, "Road", 120, SetRoadMode);
            BuildModeControls(panelRect, "Wall area", 149, SetWalledMode);
            BuildWaterControls(panelRect);
            BuildFeatureControls(panelRect);
            BuildSearchControls(panelRect);
            var statusObject = new GameObject("Selection", typeof(RectTransform), typeof(TextMeshProUGUI));
            statusObject.transform.SetParent(panelRect, false);
            RectTransform statusRect = statusObject.GetComponent<RectTransform>();
            statusRect.anchorMin = statusRect.anchorMax = new Vector2(0.5f, 0);
            statusRect.anchoredPosition = new Vector2(0, 188);
            statusRect.sizeDelta = new Vector2(936, 52);
            status = statusObject.GetComponent<TextMeshProUGUI>();
            status.fontSize = 15;
            status.alignment = TextAlignmentOptions.Center;
            status.color = Color.white;
            status.raycastTarget = false;
            SetEditMode(EditMode);
        }
        void BuildSearchControls(Transform canvas)
        {
            editToggle = BuildToggle(canvas, "Edit", 441, 54, SetEditMode);
            editToggle.SetIsOnWithoutNotify(EditMode);
            BuildMapFileButton(canvas, "Add unit", 50, CreateUnit);
            BuildMapFileButton(canvas, "Remove", 132, DestroyUnit);
            BuildMapFileButton(canvas, "Clear", 214, ClearSearch);
        }
        TextMeshProUGUI fileStatus;


        void OnDestroy()
        {
            if (Grid != null) Grid.MapChanged -= ResetSelection;
            if (GameUI != null) GameUI.Changed -= UpdateStatus;
        }

        public void OpenClimate() => Menu.OpenClimate();
        public void SaveMap() => Menu.Open(true);
        public void LoadMap() => Menu.Open(false);

        public void SaveMap(string path)
        {
            try
            {
                HexMapFile.Save(Grid, path);
                SetFileStatus($"Saved map ({HexMapFile.GetFileSize(Grid)} bytes)");
            }
            catch (Exception error) when (IsMapFileError(error))
            {
                SetFileStatus("Could not save map");
            }
        }

        public void LoadMap(string path)
        {
            try
            {
                HexMapFile.Load(Grid, path);
                Grid.GetComponent<HexMapGenerator>()?.ResetClimateDisplay();
                ResetSelection();
                Grid.GetComponentInChildren<HexMapCamera>()?.ValidatePosition();
                SetFileStatus("Loaded map");
            }
            catch (FileNotFoundException)
            {
                SetFileStatus("No saved map");
            }
            catch (Exception error) when (IsMapFileError(error))
            {
                SetFileStatus("Could not load map");
            }
        }

        static bool IsMapFileError(Exception error) => error is IOException ||
            error is UnauthorizedAccessException || error is InvalidDataException ||
            error is InvalidOperationException || error is OverflowException;

        void SetFileStatus(string message)
        {
            if (fileStatus != null) fileStatus.text = message;
        }

        void ReadMapFileInput()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard?.f9Key.wasPressedThisFrame == true) SaveMap();
            if (keyboard?.f10Key.wasPressedThisFrame == true) LoadMap();
            Gamepad pad = Gamepad.current;
            if (pad == null || !pad.rightStickButton.isPressed) return;
            if (pad.rightTrigger.wasPressedThisFrame)
            {
                padModifierUsed = true;
                SaveMap();
            }
            if (pad.leftTrigger.wasPressedThisFrame)
            {
                padModifierUsed = true;
                LoadMap();
            }
        }

        void BuildMapFileControls(Transform canvas)
        {
            BuildMapFileButton(canvas, "Save", -424, SaveMap);
            BuildMapFileButton(canvas, "Load", -342, LoadMap);
            BuildMapFileButton(canvas, "New", -260, Menu.OpenNew);
            var background = new GameObject("Map file status", typeof(RectTransform), typeof(Image));
            RectTransform rect = background.GetComponent<RectTransform>();
            rect.SetParent(canvas, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(365, 17);
            rect.sizeDelta = new Vector2(158, 24);
            Image image = background.GetComponent<Image>();
            image.color = new Color(0.055f, 0.09f, 0.14f, 0.96f);
            image.raycastTarget = false;
            var label = new GameObject("Label", typeof(RectTransform), typeof(TextMeshProUGUI));
            RectTransform labelRect = label.GetComponent<RectTransform>();
            labelRect.SetParent(rect, false);
            labelRect.anchorMin = Vector2.zero;
            labelRect.anchorMax = Vector2.one;
            labelRect.offsetMin = labelRect.offsetMax = Vector2.zero;
            fileStatus = label.GetComponent<TextMeshProUGUI>();
            fileStatus.color = Color.white;
            fileStatus.alignment = TextAlignmentOptions.Center;
            fileStatus.fontSize = 14;
            fileStatus.raycastTarget = false;
            fileStatus.text = "Map file";
            BuildMapFileButton(canvas, "Climate", -127, OpenClimate);
        }

        static void BuildMapFileButton(Transform canvas, string caption, float x, UnityEngine.Events.UnityAction click)
        {
            var control = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(Button));
            RectTransform rect = control.GetComponent<RectTransform>();
            rect.SetParent(canvas, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(x, 17);
            rect.sizeDelta = new Vector2(76, 24);
            control.GetComponent<Image>().color = new Color(0.12f, 0.20f, 0.28f);
            Button button = control.GetComponent<Button>();
            button.navigation = new Navigation { mode = Navigation.Mode.None };
            button.onClick.AddListener(click);

            var label = new GameObject("Label", typeof(RectTransform), typeof(TextMeshProUGUI));
            label.transform.SetParent(rect, false);
            RectTransform labelRect = label.GetComponent<RectTransform>();
            labelRect.anchorMin = Vector2.zero;
            labelRect.anchorMax = Vector2.one;
            labelRect.offsetMin = labelRect.offsetMax = Vector2.zero;
            var text = label.GetComponent<TextMeshProUGUI>();
            text.text = caption;
            text.fontSize = 15;
            text.alignment = TextAlignmentOptions.Center;
            text.raycastTarget = false;
        }

        static void BuildModeControls(Transform canvas, string layer, float y,
            UnityEngine.Events.UnityAction<int> changed)
        {
            string[] labels = { layer + ": Ignore", layer + ": Add", layer + ": Remove" };
            for (int i = 0; i < labels.Length; i++)
            {
                var buttonObject = new GameObject(labels[i], typeof(RectTransform), typeof(Image), typeof(Button));
                buttonObject.transform.SetParent(canvas, false);
                RectTransform rect = buttonObject.GetComponent<RectTransform>();
                rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
                rect.anchoredPosition = new Vector2(-305 + (i - 1) * 110, y);
                rect.sizeDelta = new Vector2(104, 26);
                buttonObject.GetComponent<Image>().color = new Color(0.12f, 0.2f, 0.28f);
                Button button = buttonObject.GetComponent<Button>();
                button.navigation = new Navigation { mode = Navigation.Mode.None };
                int mode = i;
                button.onClick.AddListener(() => changed(mode));
                var captionObject = new GameObject("Caption", typeof(RectTransform), typeof(TextMeshProUGUI));
                captionObject.transform.SetParent(rect, false);
                captionObject.GetComponent<RectTransform>().sizeDelta = rect.sizeDelta;
                var caption = captionObject.GetComponent<TextMeshProUGUI>();
                caption.text = labels[i];
                caption.fontSize = 12;
                caption.textWrappingMode = TextWrappingModes.NoWrap;
                caption.alignment = TextAlignmentOptions.Center;
                caption.raycastTarget = false;
            }
        }

        void BuildElevationControls(Transform canvas)
        {
            elevationSlider = BuildSlider(canvas, "Elevation", "Elevation", -74, 54, 10, SetElevation);
            elevationSlider.minValue = -4;
            colorToggle = BuildToggle(canvas, "Terrain", -174, 46, value => ApplyColor = value);
            elevationToggle = BuildToggle(canvas, "Height", -9, 54, value => ApplyElevation = value);
        }
        void BuildBrushControls(Transform canvas)
        {
            brushSlider = BuildSlider(canvas, "Brush radius", "Brush size", 76, 54, 4, SetBrushSize);
            gridToggle = BuildToggle(canvas, "Grid", 376, 54, SetGridVisible);
            gridToggle.SetIsOnWithoutNotify(GridVisible);
        }
        static Toggle BuildToggle(Transform canvas, string caption, float x, float y,
            UnityEngine.Events.UnityAction<bool> changed)
        {
            var toggleObject = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(Toggle));
            toggleObject.transform.SetParent(canvas, false);
            RectTransform rect = toggleObject.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(x, y);
            rect.sizeDelta = new Vector2(22, 22);
            toggleObject.GetComponent<Image>().color = new Color(0.18f, 0.22f, 0.3f);
            Toggle toggle = toggleObject.GetComponent<Toggle>();
            var markObject = new GameObject("Enabled", typeof(RectTransform), typeof(Image));
            markObject.transform.SetParent(rect, false);
            markObject.GetComponent<RectTransform>().sizeDelta = new Vector2(14, 14);
            markObject.GetComponent<Image>().color = new Color(0.25f, 0.85f, 0.65f);
            toggle.graphic = markObject.GetComponent<Image>();
            toggle.targetGraphic = toggleObject.GetComponent<Image>();
            toggle.navigation = new Navigation { mode = Navigation.Mode.None };
            toggle.isOn = true;
            toggle.onValueChanged.AddListener(changed);
            BuildCaption(rect, caption, 44);
            return toggle;
        }
        static void BuildCaption(RectTransform rect, string caption, float width = 86)
        {
            var textObject = new GameObject("Caption", typeof(RectTransform), typeof(TextMeshProUGUI));
            textObject.transform.SetParent(rect, false);
            textObject.GetComponent<RectTransform>().anchoredPosition = new Vector2(0, 21);
            textObject.GetComponent<RectTransform>().sizeDelta = new Vector2(width, 18);
            TextMeshProUGUI label = textObject.GetComponent<TextMeshProUGUI>();
            label.text = caption;
            label.fontSize = 13;
            label.textWrappingMode = TextWrappingModes.NoWrap;
            label.alignment = TextAlignmentOptions.Center;
            label.color = Color.white;
            label.raycastTarget = false;
        }
        public void RefreshDisplayStatus() => UpdateStatus();

        void UpdateStatus()
        {
            HexMapGenerator generator = Grid.GetComponent<HexMapGenerator>();
            if (status != null && generator != null && generator.DisplayMode != HexMapDisplayMode.Terrain)
            {
                status.text = generator.DescribeDisplay(SelectedCell) + "\nClimate: choose values or return to Terrain";
                return;
            }
            if (status != null && !EditMode)
            {
                string selection = GameUI?.SelectedUnit != null ? GameUI.SelectedUnit.Location.Coordinates.ToString() : "none";
                string goal = Grid.Search.GoalReached ? $"{Grid.Search.GoalCell.Coordinates}  turn {(Grid.Search.GoalCell.Distance - 1) / 24}" : "none";
                status.text = $"Units {Grid.Units.Count}  Selected {selection}  Destination {goal}\nClick / Space / A: select   Hover / arrows / D-pad: preview   Right click / Enter / B: move\nTab / R3+X: edit mode   L / Start: grid";
                return;
            }
            if (status != null) status.text = $"Cell {SelectedCell} ({SelectedCell % Grid.Width}, {SelectedCell / Grid.Width})  Brush texture {SelectedColor}  Brush height {ActiveElevation}  Radius {BrushSize}  River {RiverMode}  Road {RoadMode}  Water {ActiveWaterLevel}  Wall {WalledMode}\nUrban {DensityText(ApplyUrbanLevel, ActiveUrbanLevel)}   Farm {DensityText(ApplyFarmLevel, ActiveFarmLevel)}   Plants {DensityText(ApplyPlantLevel, ActivePlantLevel)}   Special {DensityText(ApplySpecialIndex, ActiveSpecialIndex)}\n1-5 / LB-RB: terrain   -/+ / LT-RT: height   Arrows / D-pad: cell   Space / A: paint   U / B: add unit   Shift+U / LT+B: remove";
        }


        Slider specialSlider;
        Toggle specialToggle;
        bool applySpecialIndex;
        public int ActiveSpecialIndex { get; private set; }
        public bool ApplySpecialIndex
        {
            get => applySpecialIndex;
            set
            {
                applySpecialIndex = value;
                specialToggle?.SetIsOnWithoutNotify(value);
                UpdateStatus();
            }
        }
        public void SetSpecialIndex(float index)
        {
            ActiveSpecialIndex = Mathf.Clamp(Mathf.RoundToInt(index), 0, 3);
            specialSlider?.SetValueWithoutNotify(ActiveSpecialIndex);
            UpdateStatus();
        }

        Slider urbanSlider;
        Toggle urbanToggle;
        bool applyUrbanLevel;
        public int ActiveUrbanLevel { get; private set; }
        public bool ApplyUrbanLevel
        {
            get => applyUrbanLevel;
            set
            {
                applyUrbanLevel = value;
                urbanToggle?.SetIsOnWithoutNotify(value);
                UpdateStatus();
            }
        }
        public void SetUrbanLevel(float level)
        {
            ActiveUrbanLevel = Mathf.Clamp(Mathf.RoundToInt(level), 0, 3);
            urbanSlider?.SetValueWithoutNotify(ActiveUrbanLevel);
            UpdateStatus();
        }

        Slider farmSlider;
        Toggle farmToggle;
        bool applyFarmLevel;
        public int ActiveFarmLevel { get; private set; }
        public bool ApplyFarmLevel
        {
            get => applyFarmLevel;
            set
            {
                applyFarmLevel = value;
                farmToggle?.SetIsOnWithoutNotify(value);
                UpdateStatus();
            }
        }
        public void SetFarmLevel(float level)
        {
            ActiveFarmLevel = Mathf.Clamp(Mathf.RoundToInt(level), 0, 3);
            farmSlider?.SetValueWithoutNotify(ActiveFarmLevel);
            UpdateStatus();
        }

        Slider plantSlider;
        Toggle plantToggle;
        bool applyPlantLevel;
        public int ActivePlantLevel { get; private set; }
        public bool ApplyPlantLevel
        {
            get => applyPlantLevel;
            set
            {
                applyPlantLevel = value;
                plantToggle?.SetIsOnWithoutNotify(value);
                UpdateStatus();
            }
        }
        public void SetPlantLevel(float level)
        {
            ActivePlantLevel = Mathf.Clamp(Mathf.RoundToInt(level), 0, 3);
            plantSlider?.SetValueWithoutNotify(ActivePlantLevel);
            UpdateStatus();
        }

        static string DensityText(bool apply, int level) => apply ? level.ToString() : "Ignore";

        bool padModifierUsed;

        void ReadFeatureInput()
        {
            Keyboard keyboard = Keyboard.current;
            Gamepad pad = Gamepad.current;
            bool featurePad = pad != null && pad.rightStickButton.isPressed;
            bool urban = keyboard?.f5Key.wasPressedThisFrame == true || featurePad && pad.dpad.left.wasPressedThisFrame;
            bool farm = keyboard?.f6Key.wasPressedThisFrame == true || featurePad && pad.dpad.up.wasPressedThisFrame;
            bool plant = keyboard?.f7Key.wasPressedThisFrame == true || featurePad && pad.dpad.right.wasPressedThisFrame;
            bool special = keyboard?.f8Key.wasPressedThisFrame == true || featurePad && pad.dpad.down.wasPressedThisFrame;
            if (featurePad && (pad.dpad.left.wasPressedThisFrame ||
                pad.dpad.up.wasPressedThisFrame || pad.dpad.right.wasPressedThisFrame || pad.dpad.down.wasPressedThisFrame))
                padModifierUsed = true;
            bool toggle = keyboard?.shiftKey.isPressed == true || featurePad && pad.leftShoulder.isPressed;
            if (urban)
            {
                if (toggle) ApplyUrbanLevel = !ApplyUrbanLevel;
                else { SetUrbanLevel((ActiveUrbanLevel + 1) % 4); ApplyUrbanLevel = true; }
            }
            if (farm)
            {
                if (toggle) ApplyFarmLevel = !ApplyFarmLevel;
                else { SetFarmLevel((ActiveFarmLevel + 1) % 4); ApplyFarmLevel = true; }
            }
            if (special)
            {
                if (toggle) ApplySpecialIndex = !ApplySpecialIndex;
                else { SetSpecialIndex((ActiveSpecialIndex + 1) % 4); ApplySpecialIndex = true; }
            }
            if (plant)
            {
                if (toggle) ApplyPlantLevel = !ApplyPlantLevel;
                else { SetPlantLevel((ActivePlantLevel + 1) % 4); ApplyPlantLevel = true; }
            }
        }

        void BuildFeatureControls(Transform canvas)
        {
            urbanSlider = BuildSlider(canvas, "Urban density", "Urban density", -74, 119, 3, SetUrbanLevel);
            farmSlider = BuildSlider(canvas, "Farm density", "Farm density", 76, 119, 3, SetFarmLevel);
            plantSlider = BuildSlider(canvas, "Plant density", "Plant density", 226, 119, 3, SetPlantLevel);
            specialSlider = BuildSlider(canvas, "Landmark", "Landmark", 376, 119, 3, SetSpecialIndex);
            urbanToggle = BuildToggle(canvas, "Apply", -9, 119, value => ApplyUrbanLevel = value);
            farmToggle = BuildToggle(canvas, "Apply", 141, 119, value => ApplyFarmLevel = value);
            plantToggle = BuildToggle(canvas, "Apply", 291, 119, value => ApplyPlantLevel = value);
            specialToggle = BuildToggle(canvas, "Apply", 441, 119, value => ApplySpecialIndex = value);
            urbanToggle.SetIsOnWithoutNotify(ApplyUrbanLevel);
            farmToggle.SetIsOnWithoutNotify(ApplyFarmLevel);
            plantToggle.SetIsOnWithoutNotify(ApplyPlantLevel);
            specialToggle.SetIsOnWithoutNotify(ApplySpecialIndex);
        }

        static Slider BuildSlider(Transform canvas, string name, string caption, float x, float y, int maxValue,
            UnityEngine.Events.UnityAction<float> changed)
        {
            var sliderObject = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(Slider));
            sliderObject.transform.SetParent(canvas, false);
            RectTransform rect = sliderObject.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(x, y);
            rect.sizeDelta = new Vector2(90, 22);
            sliderObject.GetComponent<Image>().color = new Color(0.12f, 0.16f, 0.22f);
            Slider slider = sliderObject.GetComponent<Slider>();
            slider.maxValue = maxValue;
            slider.wholeNumbers = true;
            slider.navigation = new Navigation { mode = Navigation.Mode.None };
            // Inset the travel so the whole handle stays inside the track at both limits.
            var handleArea = new GameObject("Handle area", typeof(RectTransform)).GetComponent<RectTransform>();
            handleArea.SetParent(rect, false);
            handleArea.anchorMin = Vector2.zero;
            handleArea.anchorMax = Vector2.one;
            handleArea.offsetMin = new Vector2(8, 0);
            handleArea.offsetMax = new Vector2(-8, 0);
            var handleObject = new GameObject("Handle", typeof(RectTransform), typeof(Image));
            RectTransform handle = handleObject.GetComponent<RectTransform>();
            handle.SetParent(handleArea, false);
            handle.anchorMin = handle.anchorMax = new Vector2(0, 0.5f);
            handle.sizeDelta = new Vector2(16, -12);
            handleObject.GetComponent<Image>().color = Color.white;
            slider.handleRect = handle;
            slider.targetGraphic = handleObject.GetComponent<Image>();
            slider.onValueChanged.AddListener(changed);
            BuildCaption(rect, caption);
            return slider;
        }

        public int ActiveWaterLevel { get; private set; }
        public bool ApplyWaterLevel { get; private set; } = true;
        Slider waterSlider;
        Toggle waterToggle;
        public void SetWaterLevel(float level)
        {
            ActiveWaterLevel = Mathf.Clamp(Mathf.RoundToInt(level), 0, 6);
            if (waterSlider != null) waterSlider.SetValueWithoutNotify(ActiveWaterLevel);
            UpdateStatus();
        }
        public void SetApplyWaterLevel(bool apply)
        {
            ApplyWaterLevel = apply;
            if (waterToggle != null) waterToggle.SetIsOnWithoutNotify(apply);
            UpdateStatus();
        }
        void ReadWaterInput()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null)
            {
                if (keyboard.pageUpKey.wasPressedThisFrame) SetWaterLevel(ActiveWaterLevel + 1);
                if (keyboard.pageDownKey.wasPressedThisFrame) SetWaterLevel(ActiveWaterLevel - 1);
                if (keyboard.vKey.wasPressedThisFrame) SetApplyWaterLevel(!ApplyWaterLevel);
            }
            Gamepad pad = Gamepad.current;
            if (pad == null)
            {
                padModifierUsed = false;
                return;
            }
            if (pad.rightStickButton.isPressed && pad.buttonNorth.wasPressedThisFrame)
            {
                padModifierUsed = true;
                SetApplyWaterLevel(!ApplyWaterLevel);
            }
            if (pad.rightStickButton.wasReleasedThisFrame)
            {
                if (!padModifierUsed) SetWaterLevel((ActiveWaterLevel + 1) % 7);
                padModifierUsed = false;
            }
        }
        void BuildWaterControls(Transform canvas)
        {
            waterSlider = BuildSlider(canvas, "Water level", "Water level", 226, 54, 6, SetWaterLevel);
            waterToggle = BuildToggle(canvas, "Water", 291, 54, SetApplyWaterLevel);
        }
    }
}
