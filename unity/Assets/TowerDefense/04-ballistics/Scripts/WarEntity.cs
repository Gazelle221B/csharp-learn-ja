namespace CSharpLearn.TowerDefense.Ballistics
{
    public abstract class WarEntity : GameBehavior
    {
        public WarFactory OriginFactory { get; set; }
        public override void Reclaim()
        {
            if (OriginFactory) OriginFactory.Reclaim(this);
            else DestroyImmediate(gameObject);
        }
    }
}
