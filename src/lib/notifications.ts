/**
 * Notification types and schedules
 */
export const NOTIFICATION_TYPES = {
  BREAKFAST_REMINDER: {
    id: "breakfast",
    title: "Breakfast time! 🌅",
    body: "Ready to start your day with a healthy meal?",
    hour: 7,
    minute: 0,
  },
  LUNCH_REMINDER: {
    id: "lunch",
    title: "Lunch time! 🍽️",
    body: "Time for your next meal. Check your prescription.",
    hour: 12,
    minute: 0,
  },
  DINNER_REMINDER: {
    id: "dinner",
    title: "Dinner time! 🍳",
    body: "Let’s cook something delicious.",
    hour: 18,
    minute: 0,
  },
  EVENING_CHECKIN: {
    id: "checkin",
    title: "End of day check-in 📊",
    body: "Did you follow the meal plan today?",
    hour: 21,
    minute: 0,
  },
  SUNDAY_PLANNING: {
    id: "planning",
    title: "Plan your week 📅",
    body: "Let’s set up your meals for the week.",
    hour: 10,
    minute: 0,
    dayOfWeek: 1,
  },
  GROCERY_REMINDER: {
    id: "grocery",
    title: "Grocery time! 🛒",
    body: "Your weekly shopping list is ready.",
    hour: 9,
    minute: 0,
    dayOfWeek: 6,
  },
} as const;

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    if (typeof window === "undefined") return false;

    if (!("Notification" in window)) {
      console.warn("Notifications not supported in this browser");
      return false;
    }

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }

    return false;
  } catch (error) {
    console.error("Failed to request notification permission:", error);
    return false;
  }
}

/**
 * Schedule a daily notification
 */
export async function scheduleDailyNotification(
  notificationConfig: (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES],
): Promise<string | null> {
  try {
    if (typeof window === "undefined") return null;

    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(notificationConfig.hour, notificationConfig.minute, 0, 0);

    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    const scheduledNotifications =
      JSON.parse(localStorage.getItem("scheduledNotifications") || "{}");
    scheduledNotifications[notificationConfig.id] = {
      ...notificationConfig,
      scheduledFor: scheduledTime.toISOString(),
    };
    localStorage.setItem("scheduledNotifications", JSON.stringify(scheduledNotifications));

    console.log(
      `Notification scheduled: ${notificationConfig.title} at ${scheduledTime.toLocaleTimeString()}`,
    );

    return notificationConfig.id;
  } catch (error) {
    console.error("Failed to schedule notification:", error);
    return null;
  }
}

/**
 * Send a local notification
 */
export async function sendLocalNotification(
  title: string,
  body: string,
  data?: Record<string, any>,
): Promise<void> {
  try {
    if (typeof window === "undefined") return;

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        tag: "macrochef",
        data,
      });
    }
  } catch (error) {
    console.error("Failed to send notification:", error);
  }
}

/**
 * Setup all scheduled notifications
 */
export async function setupNotifications(): Promise<void> {
  try {
    const allowed = await requestNotificationPermissions();
    if (!allowed) return;

    await Promise.all([
      scheduleDailyNotification(NOTIFICATION_TYPES.BREAKFAST_REMINDER),
      scheduleDailyNotification(NOTIFICATION_TYPES.LUNCH_REMINDER),
      scheduleDailyNotification(NOTIFICATION_TYPES.DINNER_REMINDER),
      scheduleDailyNotification(NOTIFICATION_TYPES.EVENING_CHECKIN),
      scheduleDailyNotification(NOTIFICATION_TYPES.SUNDAY_PLANNING),
      scheduleDailyNotification(NOTIFICATION_TYPES.GROCERY_REMINDER),
    ]);

    console.log("Notifications configured");
  } catch (error) {
    console.error("Failed to setup notifications:", error);
  }
}

/**
 * Check if it’s time for any scheduled notification
 */
export async function checkAndSendPendingNotifications(): Promise<void> {
  try {
    if (typeof window === "undefined") return;

    const scheduledNotifications =
      JSON.parse(localStorage.getItem("scheduledNotifications") || "{}");
    const now = new Date();

    for (const [id, notification] of Object.entries(scheduledNotifications)) {
      const config = notification as any;
      const scheduledTime = new Date(config.scheduledFor);

      if (now >= scheduledTime && !config.sent) {
        await sendLocalNotification(config.title, config.body, {
          notificationId: id,
        });

        const nextDay = new Date(scheduledTime);
        nextDay.setDate(nextDay.getDate() + 1);

        config.sent = true;
        config.scheduledFor = nextDay.toISOString();
        scheduledNotifications[id] = config;
      }

      if (config.sent) {
        const sentDate = new Date(config.scheduledFor);
        if (now.getDate() !== sentDate.getDate()) {
          config.sent = false;
        }
      }
    }

    localStorage.setItem("scheduledNotifications", JSON.stringify(scheduledNotifications));
  } catch (error) {
    console.error("Failed to check notifications:", error);
  }
}

/**
 * Save device token
 */
export async function saveDeviceToken(token: string): Promise<void> {
  try {
    localStorage.setItem("deviceToken", token);
  } catch (error) {
    console.error("Failed to save device token:", error);
  }
}

/**
 * Get saved device token
 */
export function getDeviceToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("deviceToken") || null;
}

/**
 * Clear all scheduled notifications
 */
export function clearNotifications(): void {
  try {
    localStorage.removeItem("scheduledNotifications");
    localStorage.removeItem("deviceToken");
  } catch (error) {
    console.error("Failed to clear notifications:", error);
  }
}
