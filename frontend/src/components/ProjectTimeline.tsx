import { CheckCircle, Circle, Clock, XCircle } from 'lucide-react'

export interface TimelineStep {
  id: string
  title: string
  description?: string
  status: 'completed' | 'current' | 'upcoming' | 'failed'
  date?: Date
  icon?: React.ComponentType<{ className?: string }>
}

interface ProjectTimelineProps {
  steps: TimelineStep[]
  orientation?: 'horizontal' | 'vertical'
  showDates?: boolean
}

export default function ProjectTimeline({ 
  steps, 
  orientation = 'vertical',
  showDates = true 
}: ProjectTimelineProps) {
  if (orientation === 'horizontal') {
    return (
      <div className="w-full overflow-x-auto pb-4">
        <div className="flex items-center min-w-max">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              {/* Step */}
              <div className="flex flex-col items-center min-w-[120px]">
                <div className={`relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all ${
                  step.status === 'completed'
                    ? 'bg-green-500 border-green-500 text-white'
                    : step.status === 'current'
                    ? 'bg-indigo-500 border-indigo-500 text-white animate-pulse'
                    : step.status === 'failed'
                    ? 'bg-red-500 border-red-500 text-white'
                    : 'bg-gray-200 border-gray-300 text-gray-400'
                }`}>
                  {step.status === 'completed' ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : step.status === 'failed' ? (
                    <XCircle className="w-6 h-6" />
                  ) : step.status === 'current' ? (
                    step.icon ? (
                      <step.icon className="w-6 h-6" />
                    ) : (
                      <Clock className="w-6 h-6" />
                    )
                  ) : step.icon ? (
                    <step.icon className="w-6 h-6" />
                  ) : (
                    <Circle className="w-6 h-6" />
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p className={`text-sm font-semibold ${
                    step.status === 'completed' || step.status === 'current'
                      ? 'text-gray-900'
                      : 'text-gray-500'
                  }`}>
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-xs text-gray-500 mt-1 max-w-[100px] truncate">
                      {step.description}
                    </p>
                  )}
                  {showDates && step.date && (
                    <p className="text-xs text-gray-400 mt-1">
                      {step.date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>

              {/* Connector */}
              {index < steps.length - 1 && (
                <div className={`w-16 h-0.5 mx-2 ${
                  step.status === 'completed' ? 'bg-green-500' : 'bg-gray-300'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Vertical orientation (default)
  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

      <div className="space-y-8">
        {steps.map((step, index) => (
          <div key={step.id} className="relative flex items-start gap-4">
            {/* Timeline dot */}
            <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all ${
              step.status === 'completed'
                ? 'bg-green-500 border-green-500 text-white shadow-lg'
                : step.status === 'current'
                ? 'bg-indigo-500 border-indigo-500 text-white shadow-lg animate-pulse'
                : step.status === 'failed'
                ? 'bg-red-500 border-red-500 text-white shadow-lg'
                : 'bg-white border-gray-300 text-gray-400'
            }`}>
              {step.status === 'completed' ? (
                <CheckCircle className="w-6 h-6" />
              ) : step.status === 'failed' ? (
                <XCircle className="w-6 h-6" />
              ) : step.status === 'current' ? (
                step.icon ? (
                  <step.icon className="w-6 h-6" />
                ) : (
                  <Clock className="w-6 h-6" />
                )
              ) : step.icon ? (
                <step.icon className="w-6 h-6" />
              ) : (
                <Circle className="w-6 h-6" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pt-1">
              <div className={`p-4 rounded-lg border-2 transition-all ${
                step.status === 'completed'
                  ? 'bg-green-50 border-green-200'
                  : step.status === 'current'
                  ? 'bg-indigo-50 border-indigo-200 shadow-md'
                  : step.status === 'failed'
                  ? 'bg-red-50 border-red-200'
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className={`text-lg font-bold mb-1 ${
                      step.status === 'completed' || step.status === 'current'
                        ? 'text-gray-900'
                        : 'text-gray-500'
                    }`}>
                      {step.title}
                    </h3>
                    {step.description && (
                      <p className={`text-sm ${
                        step.status === 'completed' || step.status === 'current'
                          ? 'text-gray-700'
                          : 'text-gray-500'
                      }`}>
                        {step.description}
                      </p>
                    )}
                  </div>
                  {showDates && step.date && (
                    <div className="text-xs text-gray-500 whitespace-nowrap mr-4">
                      {step.date.toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

