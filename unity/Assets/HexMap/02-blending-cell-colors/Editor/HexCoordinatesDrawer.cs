using UnityEditor;
using UnityEngine;

namespace CSharpLearn.HexMap.BlendingCellColors.Editor
{
    [CustomPropertyDrawer(typeof(HexCoordinates))]
    public sealed class HexCoordinatesDrawer : PropertyDrawer
    {
        public override void OnGUI(Rect position, SerializedProperty property, GUIContent label)
        {
            var coordinates = new HexCoordinates(
                property.FindPropertyRelative("x").intValue,
                property.FindPropertyRelative("z").intValue);
            position = EditorGUI.PrefixLabel(position, label);
            EditorGUI.LabelField(position, coordinates.ToString());
        }
    }
}
