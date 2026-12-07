import { useEffect } from 'react';

import {
  cancelLeaveReminderNotification,
  clearLeaveReminderState,
  getLeaveReminderState,
  requestLeaveReminderPermissions,
  scheduleLeaveReminderNotification,
  setLeaveReminderState,
} from '@/lib/notifications/leave-reminder';

import type { SetState } from '../types';

export const useRestoreLeaveReminder = (
  setReminderEnabled: SetState<boolean>,
  setSelectedArrivalTime: SetState<Date | null>
) => {
  // Restore leave reminder state on mount (Option A persistence)
  useEffect(() => {
    const stored = getLeaveReminderState();
    if (!stored?.enabled) return;

    setReminderEnabled(true);

    if (stored.arrivalTimeISO) {
      const arrivalDate = new Date(stored.arrivalTimeISO);
      if (!Number.isNaN(arrivalDate.getTime()) && arrivalDate.getTime() > Date.now()) {
        setSelectedArrivalTime(arrivalDate);
      } else {
        void cancelLeaveReminderNotification(stored.notificationId);
        void clearLeaveReminderState();
      }
    }
  }, []);
};

export const useLeaveReminderSync = ({
  reminderEnabled,
  setReminderEnabled,
  selectedArrivalTime,
  computedLeaveTime,
  routeSignature,
  originName,
  currentDestination,
}: {
  reminderEnabled: boolean;
  setReminderEnabled: SetState<boolean>;
  selectedArrivalTime: Date | null;
  computedLeaveTime: Date | null;
  routeSignature: string | null;
  originName: string;
  currentDestination: string;
}) => {
  useEffect(() => {
    const syncLeaveReminder = async () => {
      if (!reminderEnabled) {
        const stored = getLeaveReminderState();
        if (stored?.notificationId) {
          await cancelLeaveReminderNotification(stored.notificationId);
        }
        await clearLeaveReminderState();
        return;
      }

      if (!selectedArrivalTime) {
        const stored = getLeaveReminderState();
        if (stored?.notificationId) {
          await cancelLeaveReminderNotification(stored.notificationId);
        }
        await clearLeaveReminderState();
        return;
      }

      if (!computedLeaveTime || !routeSignature) {
        return;
      }

      if (computedLeaveTime.getTime() <= Date.now()) {
        const stored = getLeaveReminderState();
        if (stored?.notificationId) {
          await cancelLeaveReminderNotification(stored.notificationId);
        }
        await clearLeaveReminderState();
        return;
      }

      const hasPermission = await requestLeaveReminderPermissions();
      if (!hasPermission) {
        setReminderEnabled(false);
        return;
      }

      const stored = getLeaveReminderState();
      const arrivalTimeISO = selectedArrivalTime.toISOString();
      const leaveTimeISO = computedLeaveTime.toISOString();

      const shouldReschedule =
        !stored ||
        stored.routeSignature !== routeSignature ||
        stored.arrivalTimeISO !== arrivalTimeISO ||
        stored.leaveTimeISO !== leaveTimeISO;

      if (!shouldReschedule) return;

      if (stored?.notificationId) {
        await cancelLeaveReminderNotification(stored.notificationId);
      }

      const notificationId = await scheduleLeaveReminderNotification({
        leaveTime: computedLeaveTime,
        originName,
        destinationName: currentDestination,
      });

      if (notificationId) {
        await setLeaveReminderState({
          enabled: true,
          arrivalTimeISO,
          leaveTimeISO,
          routeSignature,
          notificationId,
          originName,
          destinationName: currentDestination,
        });
      }
    };

    void syncLeaveReminder();
  }, [
    reminderEnabled,
    selectedArrivalTime,
    computedLeaveTime,
    routeSignature,
    originName,
    currentDestination,
  ]);
};
