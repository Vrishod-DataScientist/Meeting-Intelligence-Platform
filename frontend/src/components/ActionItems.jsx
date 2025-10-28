import React from 'react';
import { CheckSquare, ClipboardList } from 'lucide-react';

function ActionItems({ actionItems }) {
  // Support both plain text (newline separated) or array
  let items = [];
  if (Array.isArray(actionItems)) {
    items = actionItems;
  } else if (typeof actionItems === 'string') {
    items = actionItems
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  if (!items.length) {
    return (
      <div className="bg-white rounded shadow p-6 flex items-center gap-2 text-gray-600">
        <ClipboardList className="w-6 h-6" />
        <span>No action items were recorded for this meeting.</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded shadow p-6">
      <h2 className="text-xl font-semibold mb-4 flex items-center">
        <CheckSquare className="w-6 h-6 mr-2" />
        Action Items
      </h2>
      <ul className="list-disc pl-6 space-y-1 text-gray-700">
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default ActionItems;
