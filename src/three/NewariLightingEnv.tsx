import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

/**
 * Zero-network procedural Image-Based Lighting (IBL) rig tailored to Bhaktapur's sunlit valley.
 * Makes gilded copper finials, brass temple bells, glazed Dachi Appa brick, and carved Sal wood
 * reflect warm Himalayan sky & terracotta courtyard bounce authentically.
 */
export const NewariLightingEnv: React.FC = () => (
  <Environment resolution={256} frames={1} environmentIntensity={0.62}>
    {/* Warm golden Himalayan sun key */}
    <Lightformer
      form="circle"
      intensity={2.6}
      color="#fff0cf"
      position={[12, 16, 10]}
      scale={10}
      target={[0, 0, 0]}
    />
    {/* Soft sky overhead fill */}
    <Lightformer
      form="ring"
      intensity={1.1}
      color="#d6e6ff"
      position={[0, 14, 0]}
      rotation={[Math.PI / 2, 0, 0]}
      scale={24}
    />
    {/* Warm terracotta brick courtyard bounce from below */}
    <Lightformer
      form="rect"
      intensity={0.95}
      color="#d98c5f"
      position={[0, -6, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[36, 36, 1]}
    />
    {/* Cool dusk/mountain rim fill */}
    <Lightformer
      form="rect"
      intensity={0.75}
      color="#a8c0e8"
      position={[-14, 6, -12]}
      scale={[18, 12, 1]}
      target={[0, 2, 0]}
    />
  </Environment>
);
