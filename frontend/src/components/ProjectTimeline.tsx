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
                <div 
                  className="relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all"
                  style={{
                    backgroundColor: step.status === 'completed' 
                      ? 'var(--color-success)' 
                      : step.status === 'current'
                      ? 'var(--color-primary)'
                      : step.status === 'failed'
                      ? 'var(--color-danger)'
                      : 'var(--color-border)',
                    borderColor: step.status === 'completed' 
                      ? 'var(--color-success)' 
                      : step.status === 'current'
                      ? 'var(--color-primary)'
                      : step.status === 'failed'
                      ? 'var(--color-danger)'
                      : 'var(--color-border)',
                    color: step.status === 'upcoming' ? 'var(--color-muted)' : 'white'
                  }}
                >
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
                  <p className="text-sm font-semibold" style={{ color: (step.status === 'completed' || step.status === 'current') ? 'var(--color-text)' : 'var(--color-muted)' }}>
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-xs mt-1 max-w-[100px] truncate" style={{ color: 'var(--color-muted)' }}>
                      {step.description}
                    </p>
                  )}
                  {showDates && step.date && (
                    <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                      {step.date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>

              {/* Connector */}
              {index < steps.length - 1 && (
                <div 
                  className="w-16 h-0.5 mx-2"
                  style={{
                    backgroundColor: step.status === 'completed' ? 'var(--color-success)' : 'var(--color-border)'
                  }}
                />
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
      <div className="absolute left-6 top-0 bottom-0 w-0.5" style={{ backgroundColor: 'var(--color-border)' }} />

      <div className="space-y-8">
        {steps.map((step, index) => (
          <div key={step.id} className="relative flex items-start gap-4">
            {/* Timeline dot */}
            <div 
              className="relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all"
              style={{
                backgroundColor: step.status === 'completed' ? 'var(--color-success)' : step.status === 'current' ? 'var(--color-primary)' : step.status === 'failed' ? 'var(--color-danger)' : 'var(--color-surface)',
                borderColor: step.status === 'completed' ? 'var(--color-success)' : step.status === 'current' ? 'var(--color-primary)' : step.status === 'failed' ? 'var(--color-danger)' : 'var(--color-border)',
                color: step.status === 'upcoming' ? 'var(--color-muted)' : 'white',
                boxShadow: (step.status === 'completed' || step.status === 'current' || step.status === 'failed') ? 'var(--shadow-lg)' : 'none'
              }}
            >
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
              <div 
                className="p-4 rounded-lg border-2 transition-all"
                style={{
                  backgroundColor: step.status === 'completed'
                    ? 'rgba(16, 185, 129, 0.1)'
                    : step.status === 'current'
                    ? 'var(--color-primary-soft)'
                    : step.status === 'failed'
                    ? 'rgba(244, 63, 94, 0.1)'
                    : 'var(--color-surface-2)',
                  borderColor: step.status === 'completed'
                    ? 'var(--color-success)'
                    : step.status === 'current'
                    ? 'var(--color-primary)'
                    : step.status === 'failed'
                    ? 'var(--color-danger)'
                    : 'var(--color-border)',
                  boxShadow: step.status === 'current' ? 'var(--shadow-md)' : 'none'
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 
                      className="text-lg font-bold mb-1"
                      style={{
                        color: step.status === 'completed' || step.status === 'current'
                          ? 'var(--color-text)'
                          : 'var(--color-muted)'
                      }}
                    >
                      {step.title}
                    </h3>
                    {step.description && (
                      <p 
                        className="text-sm"
                        style={{
                          color: step.status === 'completed' || step.status === 'current'
                            ? 'var(--color-text)'
                            : 'var(--color-muted)'
                        }}
                      >
                        {step.description}
                      </p>
                    )}
                  </div>
                  {showDates && step.date && (
                    <div className="text-xs whitespace-nowrap mr-4" style={{ color: 'var(--color-muted)' }}>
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

