using System;
using System.IO;
using TMPro;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.UI;
using UnityEngine.UI;
namespace CSharpLearn.HexMap.SavingAndLoading
{
    [DefaultExecutionOrder(100)]
    public sealed class HexMapEditor : MonoBehaviour
    {
        public HexGrid Grid;
        public Camera InputCamera;
        public int SelectedColor { get; private set; }
        public int SelectedCell { get; private set; }
        public int ActiveElevation { get; private set; }
        public int BrushSize { get; private set; }
        public bool LabelsVisible { get; private set; }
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
        Toggle labelsToggle;
        public void SetBrushSize(float size)
        {
            BrushSize = Mathf.Clamp((int)size, 0, 4);
            if (brushSlider != null) brushSlider.SetValueWithoutNotify(BrushSize);
            UpdateStatus();
        }
        public void SetLabelsVisible(bool visible)
        {
            LabelsVisible = visible;
            HexMapScene.SetLabelsVisible(Grid, visible);
            if (labelsToggle != null) labelsToggle.SetIsOnWithoutNotify(visible);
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
            ActiveElevation = Mathf.Clamp(Mathf.RoundToInt(elevation), 0, 6);
            if (elevationSlider != null) elevationSlider.SetValueWithoutNotify(ActiveElevation);
            UpdateStatus();
        }
        public void EditCell(HexCell center) => EditCells(center);
        public void EditCells(HexCell center)
        {
            if (center == null) return;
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
            HexCell cell = Grid.Cells[SelectedCell];
            DragEdit(previousCell, cell);
            previousCell = cell;
            UpdateStatus();
        }
        void MoveSelection(int columnStep, int rowStep)
        {
            int column = Mathf.Clamp(SelectedCell % Grid.Width + columnStep, 0, Grid.Width - 1);
            int row = Mathf.Clamp(SelectedCell / Grid.Width + rowStep, 0, Grid.Height - 1);
            SelectedCell = column + row * Grid.Width;
            if (Keyboard.current?.spaceKey.isPressed == true || Gamepad.current?.buttonSouth.isPressed == true) PaintSelected();
            UpdateStatus();
        }
        void Update()
        {
            if (Grid == null || Grid.Cells == null) return;
            ReadFeatureInput();
            bool wallPad = Gamepad.current is Gamepad padForWall &&
                padForWall.rightStickButton.isPressed && padForWall.rightShoulder.wasPressedThisFrame;
            if (wallPad) padModifierUsed = true;
            if (Keyboard.current?.f4Key.wasPressedThisFrame == true || wallPad)
                SetWalledMode(((int)WalledMode + 1) % 3);
            ReadMapFileInput();
            ReadWaterInput();
            Keyboard keyboard = Keyboard.current;
            if (Mouse.current?.leftButton.isPressed != true && keyboard?.spaceKey.isPressed != true && Gamepad.current?.buttonSouth.isPressed != true) previousCell = null;
            if (keyboard != null)
            {
                if (keyboard.tKey.wasPressedThisFrame) SetRoadMode(((int)RoadMode + 1) % 3);
                if (keyboard.rKey.wasPressedThisFrame) SetRiverMode(((int)RiverMode + 1) % 3);
                if (keyboard.leftBracketKey.wasPressedThisFrame) SetBrushSize(BrushSize - 1);
                if (keyboard.rightBracketKey.wasPressedThisFrame) SetBrushSize(BrushSize + 1);
                if (keyboard.lKey.wasPressedThisFrame) SetLabelsVisible(!LabelsVisible);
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
            Gamepad pad = Gamepad.current;
            if (pad != null)
            {
                if (pad.buttonEast.wasPressedThisFrame) SetRiverMode(((int)RiverMode + 1) % 3);
                if (pad.selectButton.wasPressedThisFrame) SetRoadMode(((int)RoadMode + 1) % 3);
                if (pad.startButton.wasPressedThisFrame) SetLabelsVisible(!LabelsVisible);
                if (pad.leftStickButton.wasPressedThisFrame) SetBrushSize((BrushSize + 1) % 5);
                if (!pad.rightStickButton.isPressed)
                {
                    if (pad.leftTrigger.wasPressedThisFrame) SetElevation(ActiveElevation - 1);
                    if (pad.rightTrigger.wasPressedThisFrame) SetElevation(ActiveElevation + 1);
                }
                if (pad.buttonWest.wasPressedThisFrame) ApplyColor = !ApplyColor;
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
            DragEdit(previousCell, touched);
            previousCell = touched;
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
            for (int index = 0; index < HexGrid.Palette.Count; index++)
            {
                var buttonObject = new GameObject("Color " + (index + 1), typeof(RectTransform), typeof(Image), typeof(Button));
                buttonObject.transform.SetParent(canvasObject.transform, false);
                RectTransform rect = buttonObject.GetComponent<RectTransform>();
                rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
                rect.anchoredPosition = new Vector2((index - (HexGrid.Palette.Count - 1) * 0.5f) * 62, 38);
                rect.sizeDelta = new Vector2(52, 40);
                buttonObject.GetComponent<Image>().color = HexGrid.Palette[index];
                Button button = buttonObject.GetComponent<Button>();
                // The board handles keyboard and gamepad input, including the submit buttons.
                button.navigation = new Navigation { mode = Navigation.Mode.None };
                int colorIndex = index;
                button.onClick.AddListener(() => SelectColor(colorIndex));
            }
            BuildMapFileControls(canvasObject.transform);
            BuildElevationControls(canvasObject.transform);
            BuildBrushControls(canvasObject.transform);
            BuildModeControls(canvasObject.transform, "River", 260, false, SetRiverMode);
            BuildModeControls(canvasObject.transform, "Road", 310, false, SetRoadMode);
            BuildModeControls(canvasObject.transform, "Wall area", -28, true, SetWalledMode);
            BuildWaterControls(canvasObject.transform);
            BuildFeatureControls(canvasObject.transform);
            var statusObject = new GameObject("Selection", typeof(RectTransform), typeof(TextMeshProUGUI));
            statusObject.transform.SetParent(canvasObject.transform, false);
            RectTransform statusRect = statusObject.GetComponent<RectTransform>();
            statusRect.anchorMin = statusRect.anchorMax = new Vector2(0.5f, 0);
            statusRect.anchoredPosition = new Vector2(0, 372);
            statusRect.sizeDelta = new Vector2(900, 73);
            status = statusObject.GetComponent<TextMeshProUGUI>();
            status.fontSize = 18;
            status.alignment = TextAlignmentOptions.Center;
            status.color = Color.white;
            status.raycastTarget = false;
            UpdateStatus();
        }
        TextMeshProUGUI fileStatus;
        static string MapPath => Path.Combine(Application.persistentDataPath, "hex-map.map");

        public void SaveMap() => SaveMap(MapPath);
        public void LoadMap() => LoadMap(MapPath);

        public void SaveMap(string path)
        {
            try
            {
                HexMapFile.Save(Grid, path);
                SetFileStatus($"Saved map ({HexMapFile.FileSize} bytes)");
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
                previousCell = null;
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
            BuildMapFileButton(canvas, "Save", -73, SaveMap);
            BuildMapFileButton(canvas, "Load", 73, LoadMap);
            var background = new GameObject("Map file status", typeof(RectTransform), typeof(Image));
            RectTransform rect = background.GetComponent<RectTransform>();
            rect.SetParent(canvas, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 1f);
            rect.anchoredPosition = new Vector2(0, -132);
            rect.sizeDelta = new Vector2(278, 28);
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
            fileStatus.fontSize = 19;
            fileStatus.raycastTarget = false;
            fileStatus.text = "Map file";
        }

        static void BuildMapFileButton(Transform canvas, string caption, float x, UnityEngine.Events.UnityAction click)
        {
            var control = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(Button));
            RectTransform rect = control.GetComponent<RectTransform>();
            rect.SetParent(canvas, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 1f);
            rect.anchoredPosition = new Vector2(x, -96);
            rect.sizeDelta = new Vector2(134, 38);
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
            text.fontSize = 22;
            text.alignment = TextAlignmentOptions.Center;
            text.raycastTarget = false;
        }

        static void BuildModeControls(Transform canvas, string layer, float y, bool atTop,
            UnityEngine.Events.UnityAction<int> changed)
        {
            string[] labels = { layer + ": Ignore", layer + ": Add", layer + ": Remove" };
            for (int i = 0; i < labels.Length; i++)
            {
                var buttonObject = new GameObject(labels[i], typeof(RectTransform), typeof(Image), typeof(Button));
                buttonObject.transform.SetParent(canvas, false);
                RectTransform rect = buttonObject.GetComponent<RectTransform>();
                rect.anchorMin = rect.anchorMax = new Vector2(0.5f, atTop ? 1 : 0);
                rect.anchoredPosition = new Vector2((i - 1) * 180, y);
                rect.sizeDelta = new Vector2(165, 34);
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
                caption.fontSize = 17;
                caption.alignment = TextAlignmentOptions.Center;
                caption.raycastTarget = false;
            }
        }

        void BuildElevationControls(Transform canvas)
        {
            var sliderObject = new GameObject("Elevation", typeof(RectTransform), typeof(Image), typeof(Slider));
            sliderObject.transform.SetParent(canvas, false);
            RectTransform rect = sliderObject.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(0, 92);
            rect.sizeDelta = new Vector2(200, 30);
            sliderObject.GetComponent<Image>().color = new Color(0.12f, 0.16f, 0.22f);
            elevationSlider = sliderObject.GetComponent<Slider>();
            elevationSlider.minValue = 0;
            elevationSlider.maxValue = 6;
            elevationSlider.wholeNumbers = true;
            elevationSlider.navigation = new Navigation { mode = Navigation.Mode.None };
            var handleObject = new GameObject("Handle", typeof(RectTransform), typeof(Image));
            handleObject.transform.SetParent(rect, false);
            RectTransform handle = handleObject.GetComponent<RectTransform>();
            handle.sizeDelta = new Vector2(24, 6);
            handleObject.GetComponent<Image>().color = Color.white;
            elevationSlider.handleRect = handle;
            elevationSlider.targetGraphic = handleObject.GetComponent<Image>();
            elevationSlider.onValueChanged.AddListener(SetElevation);
            BuildCaption(rect, "Elevation");
            colorToggle = BuildToggle(canvas, "Color", -220, value => ApplyColor = value);
            elevationToggle = BuildToggle(canvas, "Height", 220, value => ApplyElevation = value);
        }
        void BuildBrushControls(Transform canvas)
        {
            var sliderObject = new GameObject("Brush radius", typeof(RectTransform), typeof(Image), typeof(Slider));
            sliderObject.transform.SetParent(canvas, false);
            RectTransform rect = sliderObject.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(0, 200);
            rect.sizeDelta = new Vector2(200, 30);
            sliderObject.GetComponent<Image>().color = new Color(0.12f, 0.16f, 0.22f);
            brushSlider = sliderObject.GetComponent<Slider>();
            brushSlider.minValue = 0;
            brushSlider.maxValue = 4;
            brushSlider.wholeNumbers = true;
            brushSlider.navigation = new Navigation { mode = Navigation.Mode.None };
            var handleObject = new GameObject("Handle", typeof(RectTransform), typeof(Image));
            handleObject.transform.SetParent(rect, false);
            RectTransform handle = handleObject.GetComponent<RectTransform>();
            handle.sizeDelta = new Vector2(24, 6);
            handleObject.GetComponent<Image>().color = Color.white;
            brushSlider.handleRect = handle;
            brushSlider.targetGraphic = handleObject.GetComponent<Image>();
            brushSlider.onValueChanged.AddListener(SetBrushSize);
            BuildCaption(rect, "Brush size");
            labelsToggle = BuildToggle(canvas, "Labels", 330, SetLabelsVisible);
            labelsToggle.SetIsOnWithoutNotify(false);
        }
        static Toggle BuildToggle(Transform canvas, string caption, float x, UnityEngine.Events.UnityAction<bool> changed, float y = 92)
        {
            var toggleObject = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(Toggle));
            toggleObject.transform.SetParent(canvas, false);
            RectTransform rect = toggleObject.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(x, y);
            rect.sizeDelta = new Vector2(32, 32);
            toggleObject.GetComponent<Image>().color = new Color(0.18f, 0.22f, 0.3f);
            Toggle toggle = toggleObject.GetComponent<Toggle>();
            var markObject = new GameObject("Enabled", typeof(RectTransform), typeof(Image));
            markObject.transform.SetParent(rect, false);
            markObject.GetComponent<RectTransform>().sizeDelta = new Vector2(22, 22);
            markObject.GetComponent<Image>().color = new Color(0.25f, 0.85f, 0.65f);
            toggle.graphic = markObject.GetComponent<Image>();
            toggle.targetGraphic = toggleObject.GetComponent<Image>();
            toggle.navigation = new Navigation { mode = Navigation.Mode.None };
            toggle.isOn = true;
            toggle.onValueChanged.AddListener(changed);
            BuildCaption(rect, caption);
            return toggle;
        }
        static void BuildCaption(RectTransform rect, string caption)
        {
            var textObject = new GameObject("Caption", typeof(RectTransform), typeof(TextMeshProUGUI));
            textObject.transform.SetParent(rect, false);
            textObject.GetComponent<RectTransform>().anchoredPosition = new Vector2(0, 29);
            textObject.GetComponent<RectTransform>().sizeDelta = new Vector2(100, 24);
            TextMeshProUGUI label = textObject.GetComponent<TextMeshProUGUI>();
            label.text = caption;
            label.fontSize = 16;
            label.alignment = TextAlignmentOptions.Center;
            label.color = Color.white;
            label.raycastTarget = false;
        }
        void UpdateStatus()
        {
            if (status != null) status.text = $"Cell {SelectedCell}  Color {SelectedColor + 1}  Height {ActiveElevation}  Radius {BrushSize}  River {RiverMode}  Road {RoadMode}  Water {ActiveWaterLevel}  Wall {WalledMode}\nUrban {DensityText(ApplyUrbanLevel, ActiveUrbanLevel)}   Farm {DensityText(ApplyFarmLevel, ActiveFarmLevel)}   Plants {DensityText(ApplyPlantLevel, ActivePlantLevel)}   Special {DensityText(ApplySpecialIndex, ActiveSpecialIndex)}\n1-5 / LB-RB: color   -/+ / LT-RT: height   Arrows / D-pad: cell   Space / A: paint   R / B: river   T / Select: road";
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
            specialSlider = BuildDensitySlider(canvas, "Landmark", 365, SetSpecialIndex, 260);
            specialToggle = BuildToggle(canvas, "Apply", 442, value => ApplySpecialIndex = value, 260);
            specialToggle.SetIsOnWithoutNotify(ApplySpecialIndex);
            urbanSlider = BuildDensitySlider(canvas, "Urban density", -200, SetUrbanLevel);
            farmSlider = BuildDensitySlider(canvas, "Farm density", 0, SetFarmLevel);
            plantSlider = BuildDensitySlider(canvas, "Plant density", 200, SetPlantLevel);
            urbanToggle = BuildToggle(canvas, "Apply", -123, value => ApplyUrbanLevel = value, 146);
            farmToggle = BuildToggle(canvas, "Apply", 77, value => ApplyFarmLevel = value, 146);
            plantToggle = BuildToggle(canvas, "Apply", 277, value => ApplyPlantLevel = value, 146);
            urbanToggle.SetIsOnWithoutNotify(ApplyUrbanLevel);
            farmToggle.SetIsOnWithoutNotify(ApplyFarmLevel);
            plantToggle.SetIsOnWithoutNotify(ApplyPlantLevel);
        }

        static Slider BuildDensitySlider(Transform canvas, string caption, float x, UnityEngine.Events.UnityAction<float> changed, float y = 146)
        {
            var sliderObject = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(Slider));
            sliderObject.transform.SetParent(canvas, false);
            RectTransform rect = sliderObject.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(x - 8, y);
            rect.sizeDelta = new Vector2(100, 30);
            sliderObject.GetComponent<Image>().color = new Color(0.12f, 0.16f, 0.22f);
            Slider slider = sliderObject.GetComponent<Slider>();
            slider.maxValue = 3;
            slider.wholeNumbers = true;
            slider.navigation = new Navigation { mode = Navigation.Mode.None };
            var handleObject = new GameObject("Handle", typeof(RectTransform), typeof(Image));
            handleObject.transform.SetParent(rect, false);
            RectTransform handle = handleObject.GetComponent<RectTransform>();
            handle.sizeDelta = new Vector2(18, 8);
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
            var sliderObject = new GameObject("Water level", typeof(RectTransform), typeof(Image), typeof(Slider));
            sliderObject.transform.SetParent(canvas, false);
            RectTransform rect = sliderObject.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(-320, 200);
            rect.sizeDelta = new Vector2(180, 30);
            sliderObject.GetComponent<Image>().color = new Color(0.12f, 0.16f, 0.22f);
            waterSlider = sliderObject.GetComponent<Slider>();
            waterSlider.minValue = 0;
            waterSlider.maxValue = 6;
            waterSlider.wholeNumbers = true;
            waterSlider.navigation = new Navigation { mode = Navigation.Mode.None };
            var handleObject = new GameObject("Handle", typeof(RectTransform), typeof(Image));
            handleObject.transform.SetParent(rect, false);
            RectTransform handle = handleObject.GetComponent<RectTransform>();
            handle.sizeDelta = new Vector2(24, 6);
            handleObject.GetComponent<Image>().color = Color.white;
            waterSlider.handleRect = handle;
            waterSlider.targetGraphic = handleObject.GetComponent<Image>();
            waterSlider.onValueChanged.AddListener(SetWaterLevel);
            BuildCaption(rect, "Water level");
            waterToggle = BuildToggle(canvas, "Water", -350, SetApplyWaterLevel);
        }
    }
}
