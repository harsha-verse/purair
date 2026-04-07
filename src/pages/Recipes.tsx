import { motion } from 'framer-motion';

export default function Recipes() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-slide-up pb-20">
      <h2 className="text-4xl font-display font-bold text-farm-black">Feed Recipes</h2>
      <p className="text-muted-foreground">Optimal feed formulations based on current flock age and production goals.</p>
    </div>
  );
}
