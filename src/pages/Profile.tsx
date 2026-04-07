import { motion } from 'framer-motion';

export default function Profile() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-slide-up pb-20">
      <h2 className="text-4xl font-display font-bold text-farm-black">Farm Profile</h2>
      <p className="text-muted-foreground">Manage your settings, farm details, and subscription.</p>
    </div>
  );
}
