export default function StatusBadge({ status }) {
  const labels = {
    open: "Ouverte",
    assigned: "Assignée",
    in_progress: "En cours",
    completed: "Terminée",
  };

  let label = labels[status];
  if (!label) {
    label = status;
  }

  return (
    <span className={"status-badge status-" + status}>
      {label}
    </span>
  );
}
