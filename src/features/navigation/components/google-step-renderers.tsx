import React from 'react';

import { Text, View } from '@/components/ui';

import type { CombinedStep } from '../utils/combine-steps';
import { DotDivider, PersonIcon } from './icons';

export const renderWaypointStep = (
  combinedStep: CombinedStep,
  stepIndex: number,
  stepCount: number
) => {
  const step = combinedStep.step;
  const stopName = step?.navigationInstruction?.instructions || 'Stop';

  return (
    <React.Fragment key={`step-${stepIndex}`}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            borderWidth: 2,
            borderColor: '#737373',
            backgroundColor: 'transparent',
          }}
        />
        <Text
          style={{
            fontSize: 16,
            fontWeight: '500',
            color: '#211F26',
          }}
        >
          {stopName}
        </Text>
      </View>

      {stepIndex < stepCount - 1 && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 20,
            paddingLeft: 9,
            height: 16,
            justifyContent: 'center',
            marginVertical: 8,
          }}
        >
          <DotDivider />
          <View
            style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }}
          />
        </View>
      )}
    </React.Fragment>
  );
};

export const renderWalkStep = (
  combinedStep: CombinedStep,
  stepIndex: number,
  stepCount: number
) => {
  return (
    <React.Fragment key={`step-${stepIndex}`}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <PersonIcon />
          <Text
            style={{
              fontSize: 16,
              fontWeight: '500',
              color: '#211F26',
            }}
          >
            Walk {combinedStep.duration} min{combinedStep.duration !== 1 ? 's' : ''}
          </Text>
        </View>
        <Text style={{ fontSize: 14, color: '#09090B' }} />
      </View>

      {stepIndex < stepCount - 1 && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 20,
            paddingLeft: 9,
            height: 16,
            justifyContent: 'center',
            marginVertical: 8,
          }}
        >
          <DotDivider />
          <View
            style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }}
          />
        </View>
      )}
    </React.Fragment>
  );
};
