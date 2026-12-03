import React, { useState } from 'react';
import { ImageBackground, ImageBackgroundProps } from 'react-native';
import { EventData } from '../types/EventData';

type Props = Omit<ImageBackgroundProps, 'source'> & { event: EventData };

export default function EventImageBackground({ event, ...props }: Props) {
  const [failedUri, setFailedUri] = useState<string>();
  const fallback = event.fallbackImage ?? require('../assets/images/organizer-event-jazz.png');
  const uri = typeof event.image === 'string' ? event.image : undefined;
  const source = typeof event.image === 'string'
    ? uri && failedUri !== uri ? { uri } : fallback
    : event.image;

  return (
    <ImageBackground
      {...props}
      source={source}
      defaultSource={fallback}
      onError={() => setFailedUri(uri)}
    />
  );
}
