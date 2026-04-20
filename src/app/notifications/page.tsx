"use client";

import { useEffect, useState } from "react";
import { setupNotifications, clearNotifications, requestNotificationPermissions, NOTIFICATION_TYPES } from "@/lib/notifications";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppStore } from "@/store/app-store";

export default function NotificationsPage() {
  const profile = useAppStore((state) => state.profile);
  const setProfile = useAppStore((state) => state.setProfile);
  const [notificationsEnabled, setNotificationsEnabled] = useState(profile.notificationsEnabled);
  const [permissionStatus, setPermissionStatus] = useState<"granted" | "denied" | "default">("default");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionStatus(Notification.permission as "granted" | "denied" | "default");
    }
  }, []);

  const handleEnableNotifications = async () => {
    setLoading(true);
    try {
      const allowed = await requestNotificationPermissions();
      if (allowed) {
        setNotificationsEnabled(true);
        await setupNotifications();
        setProfile({ notificationsEnabled: true });
        setPermissionStatus("granted");
      } else {
        setPermissionStatus("denied");
      }
    } catch (error) {
      console.error("Failed to enable notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisableNotifications = () => {
    setNotificationsEnabled(false);
    clearNotifications();
    setProfile({ notificationsEnabled: false });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Notification Settings</h1>
        <p className="mt-1 text-sm text-gray-600">Stay on top of your meal schedule with helpful reminders.</p>
      </div>

      <Card className={notificationsEnabled ? "border-success-500 bg-success-50" : "border-warning-500 bg-warning-50"}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            <p className={`text-sm ${notificationsEnabled ? "text-success-700" : "text-warning-700"}`}>
              {notificationsEnabled ? "✓ Enabled" : "✗ Disabled"}
            </p>
          </div>
          {!notificationsEnabled && (
            <Button
              onClick={handleEnableNotifications}
              disabled={loading || permissionStatus === "denied"}
              size="sm"
            >
              {permissionStatus === "denied" ? "Permission Denied" : loading ? "Setting up..." : "Enable"}
            </Button>
          )}
          {notificationsEnabled && (
            <Button onClick={handleDisableNotifications} variant="outline" size="sm">
              Disable
            </Button>
          )}
        </div>
        {permissionStatus === "denied" && (
          <p className="mt-2 text-xs text-warning-600">
            Notification permission denied. Check your browser settings to allow notifications.
          </p>
        )}
      </Card>

      {notificationsEnabled && (
        <>
          <Card>
            <h3 className="mb-3 font-semibold text-gray-900">Daily Reminders</h3>
            <div className="space-y-3">
              {[
                NOTIFICATION_TYPES.BREAKFAST_REMINDER,
                NOTIFICATION_TYPES.LUNCH_REMINDER,
                NOTIFICATION_TYPES.DINNER_REMINDER,
                NOTIFICATION_TYPES.EVENING_CHECKIN,
              ].map((notification) => (
                <div key={notification.id} className="flex items-start justify-between rounded-lg border border-gray-200 p-3">
                  <div>
                    <p className="font-medium text-gray-900">{notification.title}</p>
                    <p className="text-sm text-gray-600">{notification.body}</p>
                    <Badge className="mt-2" variant="secondary">
                      ⏰ {String(notification.hour).padStart(2, "0")}:
                      {String(notification.minute).padStart(2, "0")}
                    </Badge>
                  </div>
                  <Checkbox defaultChecked={true} />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 font-semibold text-gray-900">Weekly Reminders</h3>
            <div className="space-y-3">
              {[NOTIFICATION_TYPES.SUNDAY_PLANNING, NOTIFICATION_TYPES.GROCERY_REMINDER].map((notification) => (
                <div key={notification.id} className="flex items-start justify-between rounded-lg border border-gray-200 p-3">
                  <div>
                    <p className="font-medium text-gray-900">{notification.title}</p>
                    <p className="text-sm text-gray-600">{notification.body}</p>
                    <Badge className="mt-2" variant="secondary">
                      📅 {notification.dayOfWeek === 1 ? "Monday" : notification.dayOfWeek === 6 ? "Saturday" : ""}
                      {" "}
                      at {String(notification.hour).padStart(2, "0")}:
                      {String(notification.minute).padStart(2, "0")}
                    </Badge>
                  </div>
                  <Checkbox defaultChecked={true} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-blue-50">
            <h3 className="font-semibold text-gray-900">💡 Tip</h3>
            <p className="mt-1 text-sm text-gray-600">
              Notifications are delivered at the scheduled times on your device. Make sure your browser is open or notifications are enabled
              in your system settings.
            </p>
          </Card>
        </>
      )}

      {!notificationsEnabled && (
        <Card className="bg-gray-50">
          <h3 className="font-semibold text-gray-900">Why Enable Notifications?</h3>
          <ul className="mt-2 space-y-2 text-sm text-gray-600">
            <li>✓ Get daily meal reminders at optimal times</li>
            <li>✓ Never miss your evening check-in</li>
            <li>✓ Weekly grocery and meal planning alerts</li>
            <li>✓ Motivation to maintain your streak</li>
          </ul>
          <Button
            className="mt-4"
            onClick={handleEnableNotifications}
            disabled={loading || permissionStatus === "denied"}
          >
            Enable Notifications Now
          </Button>
        </Card>
      )}
    </div>
  );
}
