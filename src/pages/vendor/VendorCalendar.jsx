import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import StatusPill from '../../components/dashboard/StatusPill';
import { getVendorCalendar } from '../../api';
import './VendorCalendar.css';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function VendorCalendar() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [bookings, setBookings] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getVendorCalendar(month, year, token).then(setBookings).catch(() => setBookings([]));
    setSelectedDay(null);
  }, [month, year]);

  const byDay = useMemo(() => {
    const map = {};
    bookings.forEach(b => {
      const day = Number(b.event_date.split('-')[2]);
      if (!map[day]) map[day] = [];
      map[day].push(b);
    });
    return map;
  }, [bookings]);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const goPrev = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1); } else setMonth(m => m - 1);
  };
  const goNext = () => {
    if (month === 12) { setMonth(1); setYear(y => y + 1); } else setMonth(m => m + 1);
  };

  return (
    <div className="vpage">
      <PanelCard
        title={`${MONTH_NAMES[month - 1]} ${year}`}
        action={
          <div className="vcal-nav">
            <button onClick={goPrev}><ChevronLeft size={16} /></button>
            <button onClick={goNext}><ChevronRight size={16} /></button>
          </div>
        }
      >
        <div className="vcal-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
        </div>
        <div className="vcal-grid">
          {cells.map((day, i) => (
            <div
              key={i}
              className={`vcal-cell ${day ? 'vcal-cell-active' : ''} ${day && byDay[day] ? 'vcal-has-events' : ''} ${day === selectedDay ? 'vcal-selected' : ''}`}
              onClick={() => day && setSelectedDay(day)}
            >
              {day && (
                <>
                  <span className="vcal-daynum">{day}</span>
                  {byDay[day] && <span className="vcal-dot" />}
                </>
              )}
            </div>
          ))}
        </div>
      </PanelCard>

      {selectedDay && byDay[selectedDay] && (
        <PanelCard title={`Bookings on ${MONTH_NAMES[month - 1]} ${selectedDay}`}>
          {byDay[selectedDay].map(b => (
            <div className="vlist-row" key={b.id}>
              <div className="vlist-body">
                <div className="vlist-name">{b.service_name} — {b.client_name}</div>
                <div className="vlist-sub">{b.event_location || '—'}</div>
              </div>
              <StatusPill status={b.status} />
            </div>
          ))}
        </PanelCard>
      )}
    </div>
  );
}
