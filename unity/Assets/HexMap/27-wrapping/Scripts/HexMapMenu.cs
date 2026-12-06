using System;
using System.IO;
using System.Linq;
using TMPro;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexMapMenu : MonoBehaviour
    {
        public HexMapEditor Editor { get; private set; }
        public string DirectoryPath { get; set; }
        public bool IsOpen { get; private set; }
        public string SelectedName { get; private set; } = "";
        public string[] MapNames { get; private set; } = Array.Empty<string>();
        GameObject panel;
        Transform list;
        TMP_InputField nameInput;
        TextMeshProUGUI message;
        HexMapCamera rig;
        bool saveMode;

        public void Initialize(HexMapEditor editor)
        {
            Editor = editor;
            DirectoryPath = Path.Combine(Application.persistentDataPath, "HexMaps");
            rig = editor.Grid.GetComponentInChildren<HexMapCamera>();
        }
        public string GetPath(string mapName)
        {
            if (string.IsNullOrWhiteSpace(mapName) || mapName.Length > 64 ||
                mapName != mapName.Trim() || mapName.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0 ||
                mapName.Contains('.') || mapName.Contains('/') || mapName.Contains('\\'))
                throw new ArgumentException("Use a map name without dots or path separators.");
            return Path.Combine(DirectoryPath, mapName + ".map");
        }
        public void RefreshList()
        {
            Directory.CreateDirectory(DirectoryPath);
            MapNames = Directory.GetFiles(DirectoryPath, "*.map")
                .Select(Path.GetFileNameWithoutExtension).OrderBy(name => name, StringComparer.Ordinal).ToArray();
            if (list == null) return;
            foreach (Transform child in list)
            {
                child.gameObject.SetActive(false);
                Destroy(child.gameObject);
            }
            for (int i = 0; i < MapNames.Length; i++)
            {
                string name = MapNames[i];
                Button button = MakeButton(list, name, new Vector2(0, -18 - 36 * i), new Vector2(412, 32), () => SelectMap(name));
                var rect = (RectTransform)button.transform;
                rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 1);
            }
            ((RectTransform)list).sizeDelta = new Vector2(0, Mathf.Max(96, MapNames.Length * 36));
        }
        public void SelectMap(string name)
        {
            SelectedName = name;
            if (nameInput != null) nameInput.SetTextWithoutNotify(name);
        }
        public void SaveSelected()
        {
            HexMapFile.Save(Editor.Grid, GetPath(SelectedName));
            RefreshList();
        }
        public void LoadSelected()
        {
            HexMapFile.Load(Editor.Grid, GetPath(SelectedName));
            Editor.Grid.GetComponent<HexMapGenerator>()?.ResetClimateDisplay();
            Editor.ResetSelection();
            rig?.ValidatePosition();
        }
        public void DeleteSelected()
        {
            File.Delete(GetPath(SelectedName));
            SelectMap("");
            RefreshList();
        }
        public HexMapGenerator Generator { get; private set; }
        public bool WrapMaps { get; set; } = true;
        public bool GenerateMaps { get; set; } = true;
        public void OpenNew()
        {
            OpenPanel("Generate land or create an empty map");
            Generator ??= Editor.Grid.GetComponent<HexMapGenerator>();
            MakeText(panel.transform, $"Current map: {Editor.Grid.Cells.Count(cell => !cell.IsUnderwater)} land cells / {Editor.Grid.Cells.Length}  |  Wrapping: {(Editor.Grid.Wrapping ? "On" : "Off")}", new Vector2(0, 164), new Vector2(900, 22), 16);
            BuildNumberInput("Seed", Generator.Seed, -340, 200, value => Generator.Seed = value);
            BuildNumberInput("Land %", Generator.LandPercentage, -135, 120, value => Generator.LandPercentage = value, 5, 95);
            BuildNumberInput("Regions", Generator.RegionCount, 0, 100, value => Generator.RegionCount = value, 1, 4);
            BuildNumberInput("Erosion %", Generator.ErosionPercentage, 120, 100, value => Generator.ErosionPercentage = value, 0, 100);
            BuildNumberInput("River %", Generator.RiverPercentage, 240, 90, value => Generator.RiverPercentage = value, 0, 20);
            Button generate = null;
            generate = MakeButton(panel.transform, "Generate: " + (GenerateMaps ? "On" : "Off"), new Vector2(365, 110), new Vector2(130, 34), () =>
            {
                GenerateMaps = !GenerateMaps;
                generate.GetComponentInChildren<TextMeshProUGUI>().text = "Generate: " + (GenerateMaps ? "On" : "Off");
            });
            Button wrapping = null;
            wrapping = MakeButton(panel.transform, WrapMaps ? "Wrapping: On" : "Wrapping: Off", new Vector2(205, 110), new Vector2(150, 34), () =>
            {
                WrapMaps = !WrapMaps;
                wrapping.GetComponentInChildren<TextMeshProUGUI>().text = WrapMaps ? "Wrapping: On" : "Wrapping: Off";
            });
            MakeButton(panel.transform, "Small 20 x 15", new Vector2(-335, 44), new Vector2(210, 42), () => CreateMap(20, 15));
            MakeButton(panel.transform, "Medium 40 x 30", new Vector2(-110, 44), new Vector2(210, 42), () => CreateMap(40, 30));
            MakeButton(panel.transform, "Large 80 x 60", new Vector2(115, 44), new Vector2(210, 42), () => CreateMap(80, 60));
            Button cancel = MakeButton(panel.transform, "Cancel", new Vector2(340, 44), new Vector2(210, 42), Close);
            EventSystem.current?.SetSelectedGameObject(cancel.gameObject);
        }
        public void OpenClimate(bool focusControls = false)
        {
            Generator ??= Editor.Grid.GetComponent<HexMapGenerator>();
            OpenPanel("Climate settings and map values");
            RefreshClimateMessage();
            string[] captions = { "Terrain", "Moisture", "Clouds", "Temperature", "River origins" };
            for (int i = 0; i < captions.Length; i++)
            {
                HexMapDisplayMode mode = (HexMapDisplayMode)i;
                Button display = MakeButton(panel.transform, captions[i], new Vector2(-350 + i * 175, 158), new Vector2(164, 28), () =>
                {
                    Generator.SetDisplayMode(mode);
                    RefreshClimateMessage();
                });
                if (focusControls && mode == HexMapDisplayMode.Moisture)
                    EventSystem.current?.SetSelectedGameObject(display.gameObject);
            }
            BuildClimateInput("Starting moisture", Generator.StartingMoisture, -375, 105, value => Generator.StartingMoisture = value);
            BuildClimateInput("Evaporation", Generator.EvaporationFactor, -225, 105, value => Generator.EvaporationFactor = value);
            BuildClimateInput("Rain", Generator.PrecipitationFactor, -75, 105, value => Generator.PrecipitationFactor = value);
            BuildClimateInput("Runoff", Generator.RunoffFactor, 75, 105, value => Generator.RunoffFactor = value);
            BuildClimateInput("Seepage", Generator.SeepageFactor, 225, 105, value => Generator.SeepageFactor = value);
            BuildClimateInput("Wind strength", Generator.WindStrength, 375, 105, value => Generator.WindStrength = value, 1, 10);
            BuildClimateInput("Low temperature", Generator.LowTemperature, -375, 55, value => Generator.LowTemperature = value);
            BuildClimateInput("High temperature", Generator.HighTemperature, -225, 55, value => Generator.HighTemperature = value);
            BuildClimateInput("Temp jitter", Generator.TemperatureJitter, -75, 55, value => Generator.TemperatureJitter = value);
            BuildClimateInput("Extra lakes", Generator.ExtraLakeProbability, 75, 55, value => Generator.ExtraLakeProbability = value);
            Button hemisphere = null;
            hemisphere = MakeButton(panel.transform, "Hemisphere: " + Generator.Hemisphere, new Vector2(300, 55), new Vector2(285, 30), () =>
            {
                Generator.Hemisphere = (HexMapGenerator.HemisphereMode)(((int)Generator.Hemisphere + 1) % 3);
                hemisphere.GetComponentInChildren<TextMeshProUGUI>().text = "Hemisphere: " + Generator.Hemisphere;
            });
            Button wind = null;
            wind = MakeButton(panel.transform, "Wind: " + Generator.WindDirection, new Vector2(-300, 20), new Vector2(270, 28), () =>
            {
                Generator.WindDirection = Generator.WindDirection.Next();
                wind.GetComponentInChildren<TextMeshProUGUI>().text = "Wind: " + Generator.WindDirection;
            });
            MakeButton(panel.transform, "Run 40 cycles", new Vector2(0, 20), new Vector2(270, 28), () =>
            {
                Generator.CreateClimate();
                Generator.SetTerrainType();
                Generator.SetDisplayMode(Generator.DisplayMode);
                Editor.Grid.Refresh();
                RefreshClimateMessage();
            });
            MakeButton(panel.transform, "Close", new Vector2(300, 20), new Vector2(270, 28), Close);
        }

        void RefreshClimateMessage()
        {
            message.text = Generator.DescribeDisplay(Editor.SelectedCell);
        }

        void BuildClimateInput(string caption, float value, float x, float y, Action<float> changed, float minimum = 0, float maximum = 1)
        {
            MakeText(panel.transform, caption, new Vector2(x, y + 24), new Vector2(145, 18), 14);
            var inputObject = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(TMP_InputField));
            var rect = (RectTransform)inputObject.transform;
            rect.SetParent(panel.transform, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(x, y);
            rect.sizeDelta = new Vector2(140, 28);
            inputObject.GetComponent<Image>().color = new Color(0.15f, 0.21f, 0.28f);
            var text = MakeText(rect, "", Vector2.zero, new Vector2(128, 28), 16);
            text.rectTransform.anchorMin = text.rectTransform.anchorMax = new Vector2(0.5f, 0.5f);
            var input = inputObject.GetComponent<TMP_InputField>();
            input.textViewport = rect;
            input.textComponent = text;
            input.contentType = TMP_InputField.ContentType.DecimalNumber;
            var culture = System.Globalization.CultureInfo.InvariantCulture;
            input.SetTextWithoutNotify(value.ToString("0.###", culture));
            input.onValueChanged.AddListener(text =>
            {
                if (float.TryParse(text, System.Globalization.NumberStyles.Float, culture, out float number) && float.IsFinite(number))
                    changed(Mathf.Clamp(number, minimum, maximum));
            });
            input.onEndEdit.AddListener(text =>
            {
                float number = float.TryParse(text, System.Globalization.NumberStyles.Float, culture, out float parsed) && float.IsFinite(parsed) ?
                    Mathf.Clamp(parsed, minimum, maximum) : value;
                changed(number);
                input.SetTextWithoutNotify(number.ToString("0.###", culture));
            });
        }

        void BuildNumberInput(string caption, int value, float x, float width, Action<int> changed, int minimum = int.MinValue, int maximum = int.MaxValue)
        {
            MakeText(panel.transform, caption, new Vector2(x, 140), new Vector2(width, 22), 16);
            var inputObject = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(TMP_InputField));
            var rect = (RectTransform)inputObject.transform;
            rect.SetParent(panel.transform, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(x, 110);
            rect.sizeDelta = new Vector2(width, 34);
            inputObject.GetComponent<Image>().color = new Color(0.15f, 0.21f, 0.28f);
            var text = MakeText(rect, value.ToString(), Vector2.zero, new Vector2(width - 12, 32), 18);
            text.rectTransform.anchorMin = text.rectTransform.anchorMax = new Vector2(0.5f, 0.5f);
            var input = inputObject.GetComponent<TMP_InputField>();
            input.textViewport = rect;
            input.textComponent = text;
            input.contentType = TMP_InputField.ContentType.IntegerNumber;
            input.SetTextWithoutNotify(value.ToString());
            int valueAtOpen = value;
            input.onValueChanged.AddListener(value => { if (int.TryParse(value, out int number)) changed(Mathf.Clamp(number, minimum, maximum)); });
            input.onEndEdit.AddListener(value =>
            {
                int number = int.TryParse(value, out int parsed) ? Mathf.Clamp(parsed, minimum, maximum) : valueAtOpen;
                changed(number);
                input.SetTextWithoutNotify(number.ToString());
            });
        }
        public void CreateMap(int width, int height)
        {
            if (GenerateMaps) Generator.GenerateMap(width, height, WrapMaps);
            else
            {
                if (!Editor.Grid.CreateMap(width, height, WrapMaps)) return;
                Editor.Grid.GetComponent<HexMapGenerator>()?.ResetClimateDisplay();
            }
            Editor.ResetSelection();
            Close();
        }
        public void Open(bool saving)
        {
            saveMode = saving;
            OpenPanel(saving ? "Save a named map" : "Load a named map");
            BuildList();
            BuildNameInput();
            MakeButton(panel.transform, saving ? "Save" : "Load", new Vector2(45, 42), new Vector2(130, 44), () => RunAction(() =>
            {
                if (saveMode) SaveSelected(); else LoadSelected();
                Close();
            }));
            MakeButton(panel.transform, "Delete", new Vector2(195, 42), new Vector2(130, 44), () => RunAction(DeleteSelected));
            Button cancel = MakeButton(panel.transform, "Cancel", new Vector2(360, 42), new Vector2(160, 44), Close);
            try { RefreshList(); }
            catch (Exception error) when (IsFileError(error)) { message.text = error.Message; }
            EventSystem.current?.SetSelectedGameObject(cancel.gameObject);
        }
        void RunAction(Action action)
        {
            try { action(); }
            catch (Exception error) when (IsFileError(error)) { message.text = "Could not complete action. Check the map name or file."; }
        }
        static bool IsFileError(Exception error) => error is IOException || error is UnauthorizedAccessException ||
            error is ArgumentException || error is InvalidOperationException || error is OverflowException;
        void OpenPanel(string title)
        {
            Close();
            Editor.ResetDrag();
            IsOpen = true;
            if (rig != null) rig.Locked = true;
            panel = new GameObject("Map menu", typeof(RectTransform), typeof(Image));
            var rect = (RectTransform)panel.transform;
            rect.SetParent(transform, false);
            rect.anchorMin = Vector2.zero;
            rect.anchorMax = Vector2.right;
            rect.pivot = new Vector2(0.5f, 0);
            rect.sizeDelta = new Vector2(0, 216);
            panel.GetComponent<Image>().color = new Color(0.055f, 0.08f, 0.12f);
            message = MakeText(rect, title, new Vector2(0, 188), new Vector2(900, 30), 18);
        }
        public void Close()
        {
            IsOpen = false;
            if (rig != null) rig.Locked = false;
            list = null;
            nameInput = null;
            if (panel != null)
            {
                panel.SetActive(false);
                Destroy(panel);
            }
            panel = null;
            EventSystem.current?.SetSelectedGameObject(null);
        }
        void Update()
        {
            if (IsOpen && (Keyboard.current?.escapeKey.wasPressedThisFrame == true ||
                Gamepad.current?.buttonEast.wasPressedThisFrame == true)) Close();
        }
        void OnDisable() { Close(); }
        void BuildList()
        {
            var view = new GameObject("Saved maps", typeof(RectTransform), typeof(Image), typeof(Mask), typeof(ScrollRect));
            var rect = (RectTransform)view.transform;
            rect.SetParent(panel.transform, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(-230, 90);
            rect.sizeDelta = new Vector2(430, 144);
            view.GetComponent<Image>().color = new Color(0.09f, 0.13f, 0.18f);
            var content = new GameObject("Map names", typeof(RectTransform));
            var contentRect = (RectTransform)content.transform;
            contentRect.SetParent(rect, false);
            contentRect.anchorMin = Vector2.up;
            contentRect.anchorMax = Vector2.one;
            contentRect.pivot = new Vector2(0.5f, 1);
            contentRect.sizeDelta = new Vector2(0, 96);
            list = contentRect;
            ScrollRect scroll = view.GetComponent<ScrollRect>();
            scroll.viewport = rect;
            scroll.content = contentRect;
            scroll.horizontal = false;
            scroll.movementType = ScrollRect.MovementType.Clamped;
        }
        void BuildNameInput()
        {
            MakeText(panel.transform, "Map name (select a file or type a new name)", new Vector2(210, 146), new Vector2(450, 28), 16);
            var inputObject = new GameObject("Map name", typeof(RectTransform), typeof(Image), typeof(TMP_InputField));
            var rect = (RectTransform)inputObject.transform;
            rect.SetParent(panel.transform, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(210, 104);
            rect.sizeDelta = new Vector2(450, 44);
            inputObject.GetComponent<Image>().color = new Color(0.15f, 0.21f, 0.28f);
            TextMeshProUGUI text = MakeText(rect, SelectedName, Vector2.zero, new Vector2(426, 40), 18);
            text.rectTransform.anchorMin = text.rectTransform.anchorMax = new Vector2(0.5f, 0.5f);
            nameInput = inputObject.GetComponent<TMP_InputField>();
            nameInput.textViewport = rect;
            nameInput.textComponent = text;
            nameInput.characterLimit = 64;
            nameInput.lineType = TMP_InputField.LineType.SingleLine;
            nameInput.SetTextWithoutNotify(SelectedName);
            nameInput.onValueChanged.AddListener(value => SelectedName = value);
        }
        static Button MakeButton(Transform parent, string caption, Vector2 position, Vector2 size, UnityEngine.Events.UnityAction action)
        {
            var control = new GameObject(caption, typeof(RectTransform), typeof(Image), typeof(Button));
            var rect = (RectTransform)control.transform;
            rect.SetParent(parent, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = position;
            rect.sizeDelta = size;
            control.GetComponent<Image>().color = new Color(0.12f, 0.24f, 0.32f);
            Button button = control.GetComponent<Button>();
            button.onClick.AddListener(action);
            TextMeshProUGUI text = MakeText(rect, caption, Vector2.zero, size, 17);
            text.rectTransform.anchorMin = text.rectTransform.anchorMax = new Vector2(0.5f, 0.5f);
            return button;
        }
        static TextMeshProUGUI MakeText(Transform parent, string value, Vector2 position, Vector2 size, int fontSize)
        {
            var label = new GameObject("Label", typeof(RectTransform), typeof(TextMeshProUGUI));
            var rect = (RectTransform)label.transform;
            rect.SetParent(parent, false);
            rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0);
            rect.anchoredPosition = position;
            rect.sizeDelta = size;
            var text = label.GetComponent<TextMeshProUGUI>();
            text.text = value;
            text.color = Color.white;
            text.fontSize = fontSize;
            text.alignment = TextAlignmentOptions.Center;
            text.raycastTarget = false;
            return text;
        }
    }
}
