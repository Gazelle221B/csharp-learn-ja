using System;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
namespace CSharpLearn.HexMap.AnimatingMovement
{
    public sealed class HexGameUI : MonoBehaviour
    {
        public HexGrid Grid;
        public Camera InputCamera;
        public HexMapEditor Editor;
        public HexUnit SelectedUnit { get; private set; }
        public HexCell CurrentCell { get; private set; }
        public event Action Changed;
        Vector2 previousPointer;
        bool pointerKnown;
        public void ClearSelection()
        {
            SelectedUnit = null;
            Grid.Search.Overlay?.SetSelectedUnit(null);
            CurrentCell = null;
            Grid.Search.Clear();
            Changed?.Invoke();
        }
        // Keep the selected unit's cell outlined when there is no path to show.
        void ClearPath()
        {
            Grid.Search.Clear();
            if (SelectedUnit != null) Grid.Search.SelectStart(SelectedUnit.Location);
        }
        public void SelectUnit(HexCell cell)
        {
            CurrentCell = cell;
            if (Editor != null && cell != null && Grid.GetCell(cell.Coordinates) == cell)
                Editor.SelectedCell = Array.IndexOf(Grid.Cells, cell);
            SelectedUnit = cell != null && Grid.GetCell(cell.Coordinates) == cell ? cell.Unit : null;
            Grid.Search.Overlay?.SetSelectedUnit(SelectedUnit);
            ClearPath();
            Changed?.Invoke();
        }
        public void PreviewPath(HexCell cell)
        {
            if (CurrentCell == cell && Grid.Search.StartCell == SelectedUnit?.Location) return;
            CurrentCell = cell;
            if (SelectedUnit != null && SelectedUnit.IsValidDestination(cell))
                Grid.Search.FindPath(SelectedUnit.Location, cell, 24);
            else ClearPath();
            Changed?.Invoke();
        }
        public void MoveSelectedUnit()
        {
            if (SelectedUnit == null || !Grid.Search.GoalReached ||
                Grid.Search.StartCell != SelectedUnit.Location ||
                !SelectedUnit.IsValidDestination(CurrentCell)) return;
            SelectedUnit.Travel(Grid.Search.GetPath());
            ClearPath();
            Changed?.Invoke();
        }
        void Update()
        {
            if (Grid == null || InputCamera == null || Editor?.EditMode == true || Editor?.Menu?.IsOpen == true) return;
            Mouse mouse = Mouse.current;
            if (mouse == null) return;
            Vector2 pointer = mouse.position.ReadValue();
            bool pointerMoved = !pointerKnown || pointer != previousPointer;
            previousPointer = pointer;
            pointerKnown = true;
            if (!pointerMoved && !mouse.leftButton.wasPressedThisFrame && !mouse.rightButton.wasPressedThisFrame) return;
            if (EventSystem.current != null && EventSystem.current.IsPointerOverGameObject())
            {
                PreviewPath(null);
                return;
            }
            HexCell cell = Grid.GetCell(InputCamera.ScreenPointToRay(mouse.position.ReadValue()));
            if (mouse.leftButton.wasPressedThisFrame) SelectUnit(cell);
            else if (SelectedUnit != null)
            {
                PreviewPath(cell);
                if (mouse.rightButton.wasPressedThisFrame) MoveSelectedUnit();
            }
        }
    }
}
