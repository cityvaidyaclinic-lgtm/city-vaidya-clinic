'use client';

import { useEffect, useState } from 'react';
import { defaultPrices } from './booking-config';

export function useClinicPrices() {
  const [prices, setPrices] = useState(defaultPrices);
  const [dummyPayment, setDummyPayment] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/prices', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(value => {
        if (!value) return;
        setPrices({ audio: value.audio, video: value.video, opd: value.opd });
        setDummyPayment(value.dummyPayment !== false);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return [prices, setPrices, dummyPayment];
}
