import React, { useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { PreviewBloodRequest, PreviewDonor, PreviewNotification } from '../data/previewData';

interface NotificationCenterProps {
  notifications: PreviewNotification[];
  requests?: PreviewBloodRequest[];
  donor?: PreviewDonor;
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
  onDonorRespond?: (requestId: number, accept: boolean, note: string) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  requests = [],
  donor,
  onMarkRead,
  onMarkAllRead,
  onDonorRespond,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [noteByRequest, setNoteByRequest] = useState<Record<number, string>>({});

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayed = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const typeLabel = (type: PreviewNotification['type']) => {
    switch (type) {
      case 'BLOOD_REQUEST_CREATED':
        return 'New Blood Request';
      case 'DONOR_PLEDGED':
        return 'Donor Pledged';
      case 'DONOR_DECLINED':
        return 'Donor Unavailable';
      case 'REQUEST_STATUS_UPDATED':
        return 'Status Update';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-[#C81E1E]" />
          <div>
            <h3 className="text-lg font-bold text-[#0F294A]">Notification Center</h3>
            <p className="text-xs text-slate-500">
              {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All updates reviewed'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                filter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                filter === 'unread' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0F294A] hover:bg-slate-50 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-lg">
          No notifications in this view.
        </div>
      ) : (
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {displayed.map((notif) => {
            const linkedReq = notif.requestId
              ? requests.find((r) => r.id === notif.requestId)
              : undefined;
            const canDonorRespond =
              Boolean(donor && onDonorRespond && linkedReq) &&
              notif.type === 'BLOOD_REQUEST_CREATED' &&
              linkedReq &&
              !linkedReq.pledgedDonorId &&
              linkedReq.status !== 'COMPLETED' &&
              linkedReq.status !== 'REJECTED' &&
              linkedReq.bloodGroup === donor?.bloodGroup;

            return (
              <div
                key={notif.id}
                className={`p-4 transition-colors ${notif.read ? 'bg-white' : 'bg-red-50/35'}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-[240px]">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#C81E1E]">{typeLabel(notif.type)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{notif.createdAt}</span>
                      {!notif.read && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#0F294A]">Unread</span>
                        </>
                      )}
                    </div>
                    <div className="font-bold text-slate-900 text-sm">{notif.title}</div>
                    <p className="text-sm text-slate-600 leading-relaxed">{notif.message}</p>

                    {linkedReq?.pledgedDonorName && (
                      <div className="pt-1 text-xs font-semibold text-emerald-700">
                        Confirmed Donor: {linkedReq.pledgedDonorName}
                        {linkedReq.donorResponseNote ? ` — "${linkedReq.donorResponseNote}"` : ''}
                      </div>
                    )}

                    {canDonorRespond && linkedReq && onDonorRespond && (
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={noteByRequest[linkedReq.id] || ''}
                          onChange={(e) =>
                            setNoteByRequest({ ...noteByRequest, [linkedReq.id]: e.target.value })
                          }
                          placeholder="Optional arrival time or note (e.g. Arriving at 3 PM)"
                          className="flex-1 min-w-[210px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <button
                          onClick={() => {
                            onDonorRespond(linkedReq.id, true, noteByRequest[linkedReq.id] || '');
                            onMarkRead(notif.id);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Pledge to Donate
                        </button>
                        <button
                          onClick={() => {
                            onDonorRespond(linkedReq.id, false, noteByRequest[linkedReq.id] || '');
                            onMarkRead(notif.id);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                        >
                          Unavailable
                        </button>
                      </div>
                    )}
                  </div>

                  {!notif.read && (
                    <button
                      onClick={() => onMarkRead(notif.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
                    >
                      <Check className="w-3 h-3" />
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
