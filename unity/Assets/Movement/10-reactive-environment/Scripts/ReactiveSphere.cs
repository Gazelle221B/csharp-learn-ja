namespace CSharpLearn.Movement
{
    public class ReactiveSphere : SwimmingSphere
    {
        public void PreventSnapToGround()
        {
            stepsSinceLastJump = -1;
        }
    }
}
