/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';

export interface BatteryState {
  level: number; // 0 to 100
  charging: boolean;
  supported: boolean;
}

export interface DeviceInfo {
  platform: string;
  userAgent: string;
  screenWidth: number;
  screenHeight: number;
  cores: number;
  memoryGb?: number;
  touchSupport: boolean;
  online: boolean;
}

export function useDeviceStatus() {
  const [battery, setBattery] = useState<BatteryState>({
    level: 88,
    charging: false,
    supported: false,
  });
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Clock tick every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Online / Offline listeners
  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Battery API integration
  useEffect(() => {
    let batteryObj: any = null;

    if ('getBattery' in navigator) {
      (navigator as any)
        .getBattery()
        .then((batt: any) => {
          batteryObj = batt;
          const updateBattery = () => {
            setBattery({
              level: Math.round(batt.level * 100),
              charging: batt.charging,
              supported: true,
            });
          };

          updateBattery();
          batt.addEventListener('levelchange', updateBattery);
          batt.addEventListener('chargingchange', updateBattery);
        })
        .catch(() => {
          setBattery({ level: 92, charging: true, supported: false });
        });
    } else {
      // Fallback for browsers without Battery API
      setBattery({ level: 94, charging: false, supported: false });
    }

    return () => {
      if (batteryObj) {
        batteryObj.removeEventListener?.('levelchange', () => {});
        batteryObj.removeEventListener?.('chargingchange', () => {});
      }
    };
  }, []);

  const getDeviceInfo = (): DeviceInfo => {
    const nav = typeof navigator !== 'undefined' ? navigator : ({} as any);
    return {
      platform: nav.userAgentData?.platform || nav.platform || 'Android OS',
      userAgent: nav.userAgent || 'Android Client',
      screenWidth: typeof window !== 'undefined' ? window.innerWidth : 390,
      screenHeight: typeof window !== 'undefined' ? window.innerHeight : 844,
      cores: nav.hardwareConcurrency || 8,
      memoryGb: (nav as any).deviceMemory || 8,
      touchSupport: typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0),
      online,
    };
  };

  return {
    battery,
    online,
    currentTime,
    deviceInfo: getDeviceInfo(),
  };
}
