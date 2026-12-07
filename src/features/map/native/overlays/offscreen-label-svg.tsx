import React from 'react';
import Svg, { Text as SvgText } from 'react-native-svg';

// Off-screen SVG renderer for generating label images.
// Renders an SVG hidden off-screen, converts to base64 via toDataURL,
// and provides the URI for use with Marker's image prop.
// This bypasses the Marker's broken SizeReportingShadowNode on New Architecture (Fabric),
// which locks the bitmap width to 100px regardless of child view dimensions.
export const OffscreenLabelSvg = React.memo<{
  id: string;
  text: string;
  fontSize: number;
  strokeWidth: number;
  color: string;
  onImageReady: (id: string, uri: string) => void;
}>(({ id, text, fontSize, strokeWidth, color, onImageReady }) => {
  const svgRef = React.useRef<Svg>(null);

  const labelWidth = Math.max(80, Math.ceil(text.length * fontSize * 0.65 + strokeWidth * 3 + 16));
  const labelHeight = Math.max(22, Math.ceil(fontSize + 10));
  const textY = Math.round(labelHeight * 0.75);

  React.useEffect(() => {
    const t = setTimeout(() => {
      svgRef.current?.toDataURL((base64: string) => {
        onImageReady(id, `data:image/png;base64,${base64}`);
      });
    }, 50);
    return () => clearTimeout(t);
  }, [id, text, fontSize, strokeWidth, color, onImageReady]);

  return (
    <Svg ref={svgRef} width={labelWidth} height={labelHeight}>
      <SvgText
        x={labelWidth / 2}
        y={textY}
        fontSize={fontSize}
        fontWeight="600"
        fill="none"
        textAnchor="middle"
        stroke="#FFFFFF"
        strokeWidth={strokeWidth}
      >
        {text}
      </SvgText>
      <SvgText
        x={labelWidth / 2}
        y={textY}
        fontSize={fontSize}
        fontWeight="600"
        fill={color}
        textAnchor="middle"
      >
        {text}
      </SvgText>
    </Svg>
  );
});

OffscreenLabelSvg.displayName = 'OffscreenLabelSvg';

// Off-screen SVG renderer for multi-line area labels (academic/residence).
// Same approach as OffscreenLabelSvg but handles multi-line text with \n splits.
export const OffscreenAreaLabelSvg = React.memo<{
  id: string;
  text: string;
  fontSize: number;
  strokeWidth: number;
  color: string;
  onImageReady: (id: string, uri: string) => void;
}>(({ id, text, fontSize, strokeWidth, color, onImageReady }) => {
  const svgRef = React.useRef<Svg>(null);
  const lines = text.split('\n');

  const maxLineLength = lines.reduce((max, line) => Math.max(max, line.length), 0);
  const labelWidth = Math.max(80, Math.ceil(maxLineLength * fontSize * 0.65 + strokeWidth * 3 + 16));
  const lineHeight = Math.round(fontSize * 1.15);
  const totalTextHeight = lineHeight * lines.length;
  const labelHeight = Math.max(30, Math.ceil(totalTextHeight + fontSize));
  const textStartY = Math.round((labelHeight - totalTextHeight) / 2 + fontSize * 0.9);

  React.useEffect(() => {
    const t = setTimeout(() => {
      svgRef.current?.toDataURL((base64: string) => {
        onImageReady(id, `data:image/png;base64,${base64}`);
      });
    }, 50);
    return () => clearTimeout(t);
  }, [id, text, fontSize, strokeWidth, color, onImageReady]);

  return (
    <Svg ref={svgRef} width={labelWidth} height={labelHeight}>
      {lines.map((line, index) => (
        <SvgText
          key={`stroke-${index}`}
          x={labelWidth / 2}
          y={textStartY + index * lineHeight}
          fontSize={fontSize}
          fontWeight="bold"
          fill="none"
          textAnchor="middle"
          stroke="#FFFFFF"
          strokeWidth={strokeWidth}
        >
          {line}
        </SvgText>
      ))}
      {lines.map((line, index) => (
        <SvgText
          key={`fill-${index}`}
          x={labelWidth / 2}
          y={textStartY + index * lineHeight}
          fontSize={fontSize}
          fontWeight="bold"
          fill={color}
          textAnchor="middle"
        >
          {line}
        </SvgText>
      ))}
    </Svg>
  );
});

OffscreenAreaLabelSvg.displayName = 'OffscreenAreaLabelSvg';
