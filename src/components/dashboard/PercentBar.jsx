import './dashboard-components.css';

const COLORS = ['#00873e', '#F97316', '#3B82F6', '#8B5CF6', '#EF4444', '#0EA5E9'];

export default function PercentBar({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="vpercent-list">
      {items.map((item, i) => (
        <div className="vpercent-row" key={item.service ?? i}>
          <div className="vpercent-row-top">
            <span className="vpercent-label">{item.service}</span>
            <span className="vpercent-value">{item.percentage}%</span>
          </div>
          <div className="vpercent-track">
            <div
              className="vpercent-fill"
              style={{ width: `${item.percentage}%`, background: COLORS[i % COLORS.length] }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
