import React, { useMemo } from 'react';
import { View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import QRCode from 'qrcode';
import Svg, { Path, Rect } from 'react-native-svg';
import { AppColors } from '../constants/colors';

interface QrCodeSvgProps {
  value: string;
  size: number;
  color?: string;
  backgroundColor?: string;
}

export function buildQrPathData(value: string, size: number): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const symbol = QRCode.create(trimmed, { errorCorrectionLevel: 'H' });
    const count = symbol.modules.size;
    const data = symbol.modules.data;
    const quietZone = 2;
    const total = count + quietZone * 2;
    const cell = size / total;

    let d = '';
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (data[r * count + c]) {
          const x = ((c + quietZone) * cell).toFixed(2);
          const y = ((r + quietZone) * cell).toFixed(2);
          const w = cell.toFixed(2);
          d += `M${x},${y}h${w}v${w}h-${w}z`;
        }
      }
    }
    return d;
  } catch {
    return null;
  }
}

export function buildQrSvgMarkup(
  value: string,
  size: number,
  color = '#004D26',
  backgroundColor = '#FFFFFF'
): string {
  const d = buildQrPathData(value, size);
  if (!d) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect x="0" y="0" width="${size}" height="${size}" fill="${backgroundColor}"/><path d="${d}" fill="${color}"/></svg>`;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size,
  color = '#004D26',
  backgroundColor = '#FFFFFF',
}) => {
  const pathData = useMemo(() => buildQrPathData(value, size), [size, value]);

  if (!pathData) {
    return (
      <View
        style={{
          width: size,
          height: size,
          backgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <MaterialIcons name="qr-code-2" size={Math.round(size * 0.72)} color={AppColors.textSlate} />
      </View>
    );
  }

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Rect x={0} y={0} width={size} height={size} fill={backgroundColor} />
      <Path d={pathData} fill={color} />
    </Svg>
  );
};
