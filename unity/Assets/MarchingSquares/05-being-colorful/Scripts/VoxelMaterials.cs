// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using System;
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    // The material pair for one fill state: element 0 of the array is state 1, element 1 is state 2, ...
    [Serializable]
    public struct VoxelMaterials
    {
        public Material surfaceMaterial, wallMaterial;

        public VoxelMaterials(Material surfaceMaterial, Material wallMaterial)
        {
            this.surfaceMaterial = surfaceMaterial;
            this.wallMaterial = wallMaterial;
        }
    }
}
