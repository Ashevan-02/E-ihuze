import PanelCard from './PanelCard';

export default function ChartCard({ title, action, children, height = 280 }) {
  return (
    <PanelCard title={title} action={action}>
      <div style={{ width: '100%', height }}>{children}</div>
    </PanelCard>
  );
}
