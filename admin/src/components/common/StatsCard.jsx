const StatsCard = ({ title, value, cardClass, valueClass, accentClass }) => {
  return (
    <div
      className={`relative p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left overflow-hidden ${cardClass}`}
    >
      <span className={`absolute left-0 top-0 h-1 w-full ${accentClass}`} />
      <p className="m-0 text-xs uppercase tracking-wide text-gray-600 font-semibold mb-2">
        {title}
      </p>
      <p className={`m-0 text-4xl font-semibold ${valueClass}`}>
        {value}
      </p>
    </div>
  );
};

export default StatsCard;
