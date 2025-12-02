
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import {
  requestNotificationPermission,
  scheduleVaccineNotifications,
} from "@/lib/notifications";

export function useNotifications() {
  const { healthRecords, animals, markHealthRecordNotified } = useStore();
  const [isEnabled, setIsEnabled] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported("Notification" in window);
  }, []);

  const enableNotifications = async () => {
    const permission = await requestNotificationPermission();
    setIsEnabled(permission.granted);
    return permission.granted;
  };

  useEffect(() => {
    if (!isEnabled || !isSupported) return;

    // Check for upcoming vaccines every hour
    const checkInterval = setInterval(() => {
      scheduleVaccineNotifications(healthRecords, animals, markHealthRecordNotified);
    }, 60 * 60 * 1000); // 1 hour

    // Check immediately on mount
    scheduleVaccineNotifications(healthRecords, animals, markHealthRecordNotified);

    return () => clearInterval(checkInterval);
  }, [isEnabled, isSupported, healthRecords, animals, markHealthRecordNotified]);

  return {
    isEnabled,
    isSupported,
    enableNotifications,
  };
}
