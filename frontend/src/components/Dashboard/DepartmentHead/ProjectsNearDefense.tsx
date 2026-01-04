import React from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { Calendar, ArrowRight } from 'lucide-react'
import { GraduationProjectDto } from '../../../types/graduationProject'

interface ProjectsNearDefenseProps {
    projects: GraduationProjectDto[]
}

export const ProjectsNearDefense: React.FC<ProjectsNearDefenseProps> = ({ projects }) => {
    const { t, dir } = useTranslation()
    const isRTL = dir === 'rtl'

    return (
        <div className="card p-6 rounded-xl border h-full flex flex-col" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                    {t('dashboard.departmentHead.projectsNearDefense')}
                </h3>
                <button className="text-sm font-medium flex items-center gap-1" style={{ color: 'var(--color-primary)' }}>
                    {t('dashboard.viewAll')}
                    <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                </button>
            </div>

            <div className="space-y-4 flex-1">
                {projects.length > 0 ? (
                    projects.map((project) => (
                        <div
                            key={project.id}
                            className="p-3 rounded-lg border hover:shadow-md transition-all cursor-pointer group"
                            style={{ borderColor: 'var(--color-border)' }}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-sm line-clamp-1 group-hover:text-blue-600 transition-colors" style={{ color: 'var(--color-text)' }}>
                                    {project.title}
                                </h4>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium">
                                    {project.status}
                                </span>
                            </div>

                            <div className="flex items-center gap-4 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    <span>2024-05-20</span> {/* Mock date */}
                                </div>
                                <span>•</span>
                                <span>{project.studentName || 'Student Name'}</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                        <Calendar className="w-10 h-10 mb-2 opacity-20" />
                        <p className="text-sm">{t('dashboard.departmentHead.noProjectsNearDefense')}</p>
                    </div>
                )}
            </div>
        </div>
    )
}
