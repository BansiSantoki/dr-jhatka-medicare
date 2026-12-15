import React from 'react';
import { MaterialIcons } from '@expo/vector-icons';

export type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

const ICON_MAP: Record<string, MaterialIconName> = {
  'medical-services': 'medical-services',
  'accessibility-new': 'accessibility-new',
  'monitor-heart': 'monitor-heart',
  'airport-shuttle': 'airport-shuttle',
  badge: 'badge',
  'health-and-safety': 'health-and-safety',
  healing: 'healing',
  biotech: 'biotech',
  elderly: 'elderly',
  'local-shipping': 'local-shipping',
  emergency: 'emergency',
  'wheelchair-pickup': 'wheelchair-pickup',
  psychology: 'psychology',
  'fitness-center': 'fitness-center',
  'pregnant-woman': 'pregnant-woman',
  'airline-seat-recline-normal': 'airline-seat-recline-normal',
  hotel: 'hotel',
  'credit-card': 'credit-card',
  person: 'person',
  bolt: 'bolt',
  'arrow-forward': 'arrow-forward',
};

interface AppIconProps {
  name: string;
  size?: number;
  color?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({ name, size = 24, color = '#005B32' }) => {
  const resolved: MaterialIconName = ICON_MAP[name] ?? (name as MaterialIconName) ?? 'medical-services';
  return <MaterialIcons name={resolved} size={size} color={color} />;
};
