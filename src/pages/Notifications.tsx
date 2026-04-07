import { motion } from 'framer-motion';

export default function Notifications() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-slide-up pb-20">
      <h2 className="text-4xl font-display font-bold text-farm-black">Notifications</h2>
      <p className="text-muted-foreground">Recent alerts and system messages.</p>
    </div>
  );
}
