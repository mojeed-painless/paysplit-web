export const NOTIFICATION_CHANNELS = ['Push Notifications', 'SMS Alerts', 'Email Notifications'];
export const NOTIFICATION_CHANNEL_KEYS = {
  'Push Notifications': 'push',
  'SMS Alerts': 'sms',
  'Email Notifications': 'email',
};
export const NOTIFICATION_ITEMS = [
  { key: 'salaryReceived', label: 'Salary received' },
  { key: 'splitCompleted', label: 'Split completed' },
  { key: 'transferUpdates', label: 'Transfer updates' },
  { key: 'accountUpdates', label: 'Account updates' },
];

export const PAYDAYS = Array.from({ length: 31 }, (_, index) => {
  const day = index + 1;
  const suffix = day % 10 === 1 && day !== 11
    ? 'st'
    : day % 10 === 2 && day !== 12
      ? 'nd'
      : day % 10 === 3 && day !== 13
        ? 'rd'
        : 'th';
  return `${day}${suffix}`;
});
