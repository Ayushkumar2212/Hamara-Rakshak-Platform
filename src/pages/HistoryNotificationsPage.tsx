import { useState } from 'react';
import { Bell, CheckCheck, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function HistoryNotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    sosEvents,
    bookings,
    updateBookingStatus,
  } = useApp();
  const [tab, setTab] = useState<'notifications' | 'sos' | 'bookings'>('notifications');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
            History &amp; Notifications
          </h1>
          <p className="text-sm text-[#5c5353] mt-1">
            Review Emergency SOS logs, booking request drafts, and in-app activity notifications.
          </p>
        </div>
        {tab === 'notifications' && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="btn-glossy-white px-4 py-2 rounded-xl text-xs shrink-0"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 p-1 bg-black/[0.04] rounded-xl w-fit">
        {([
          ['notifications', `Notifications (${notifications.length})`],
          ['sos', `SOS History (${sosEvents.length})`],
          ['bookings', `Requests (${bookings.length})`],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap ${
              tab === id ? 'bg-white text-[#161212] shadow-sm' : 'text-[#5c5353]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'notifications' && (
        <div className="liquid-glass-subtle rounded-2xl divide-y divide-black/[0.06]">
          {notifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#756b6b]">No notifications yet.</div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 ${n.read ? 'opacity-75' : 'bg-red-50/30'}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-[#b91c1c]" />
                    <span className="text-sm font-semibold text-[#161212]">{n.title}</span>
                  </div>
                  <p className="text-xs text-[#5c5353] leading-relaxed">{n.body}</p>
                  <div className="text-[11px] text-[#756b6b] font-mono tabular-nums">
                    {n.category} · {new Date(n.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs font-medium text-[#991b1b] hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'sos' && (
        <div className="liquid-glass-subtle rounded-2xl divide-y divide-black/[0.06]">
          {sosEvents.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#756b6b]">
              No Emergency SOS events recorded.
            </div>
          ) : (
            sosEvents.map((ev) => (
              <div key={ev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#161212]">
                    <ShieldAlert className="w-4 h-4 text-[#b91c1c]" />
                    <span>Trigger: {ev.triggerSource}</span>
                    <span className="text-xs font-mono text-[#991b1b]">[{ev.status.toUpperCase()}]</span>
                  </div>
                  <p className="text-xs text-[#5c5353]">{ev.note}</p>
                  <div className="text-[11px] text-[#756b6b] font-mono tabular-nums">
                    {new Date(ev.createdAt).toLocaleString('en-IN')}
                    {ev.latitude !== null && ev.longitude !== null
                      ? ` · GPS ${ev.latitude}, ${ev.longitude}`
                      : ' · GPS unavailable'}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="liquid-glass-subtle rounded-2xl divide-y divide-black/[0.06]">
          {bookings.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#756b6b]">
              No booking or blood requests logged yet.
            </div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#161212]">{b.targetName}</div>
                  <div className="text-xs text-[#5c5353]">
                    {b.kind} · {b.detail} · {b.preferredDate} ({b.slot})
                  </div>
                  <div className="text-[11px] text-[#756b6b] font-mono mt-0.5">
                    Source: {b.source} · Status: {b.status}
                  </div>
                </div>
                {b.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(b.id, 'cancelled')}
                    className="btn-glossy-white px-3 py-1.5 rounded-lg text-xs shrink-0"
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
