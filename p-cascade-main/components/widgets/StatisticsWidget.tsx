interface StatisticsWidgetProps {
  stats?: any
}

export function StatisticsWidget({ stats: _stats }: StatisticsWidgetProps = {}) {
  return (
    <div className="p-4 border border-gray-200 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Statistics</h3>
      <p className="text-gray-600 text-sm">Statistics coming soon</p>
    </div>
  )
}



