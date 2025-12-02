
import { HealthRecord } from "./mock-data";

export interface NotificationPermission {
  granted: boolean;
  denied: boolean;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!("Notification" in window)) {
    return { granted: false, denied: true };
  }

  if (Notification.permission === "granted") {
    return { granted: true, denied: false };
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return {
      granted: permission === "granted",
      denied: permission === "denied",
    };
  }

  return { granted: false, denied: true };
}

export function checkUpcomingVaccines(healthRecords: HealthRecord[]): HealthRecord[] {
  const today = new Date();
  const threeDaysFromNow = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

  return healthRecords.filter(record => {
    if (!record.next_dose_date || record.is_reminder_sent) return false;
    
    const doseDate = new Date(record.next_dose_date);
    return doseDate >= today && doseDate <= threeDaysFromNow;
  });
}

export function sendVaccineNotification(
  animalName: string,
  vaccineName: string,
  dueDate: string
): void {
  if (Notification.permission === "granted") {
    new Notification("GadoTech - Vacina Vencendo", {
      body: `${animalName} precisa de ${vaccineName} em ${new Date(dueDate).toLocaleDateString('pt-BR')}`,
      icon: "/favicon.png",
      badge: "/favicon.png",
      tag: `vaccine-${dueDate}`,
      requireInteraction: true,
    });
  }
}

export function scheduleVaccineNotifications(
  healthRecords: HealthRecord[],
  animals: any[],
  markAsNotified: (id: string) => void
): void {
  const upcomingVaccines = checkUpcomingVaccines(healthRecords);

  upcomingVaccines.forEach(record => {
    const animal = animals.find(a => a.id === record.animal_id);
    if (animal) {
      sendVaccineNotification(
        animal.earring_number,
        record.product_name,
        record.next_dose_date!
      );
      markAsNotified(record.id);
    }
  });
}
