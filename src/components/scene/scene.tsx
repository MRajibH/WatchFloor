'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { sceneLoaders } from '@/generated/scene-loaders';

const scenes: Record<string, ComponentType> = Object.fromEntries(Object.entries(sceneLoaders).map(([id, load]) => [id, dynamic(load)]));

export function Scene({ id }: { id: string }) {
  const Drawing = scenes[id];
  return Drawing ? <Drawing /> : null;
}
