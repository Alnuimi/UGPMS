import React from 'react'

interface LogoProps {
    variant?: 'full' | 'icon' | 'horizontal'
    size?: 'sm' | 'md' | 'lg' | 'xl'
    className?: string
    color?: string
    hideTextOnMobile?: boolean
    isWhite?: boolean
}

const Logo: React.FC<LogoProps> = ({
    variant = 'full',
    size = 'md',
    className = '',
    hideTextOnMobile = false,
    isWhite = false
}) => {
    const sizeClasses = {
        sm: variant === 'icon' ? 'w-9 h-9' : 'h-9',
        md: variant === 'icon' ? 'w-12 h-12' : 'h-12',
        lg: variant === 'icon' ? 'w-16 h-16' : 'h-16',
        xl: variant === 'icon' ? 'w-24 h-24' : 'h-24',
    }

    const primaryColor = isWhite ? '#FFFFFF' : 'var(--color-primary)'
    const textColor = isWhite ? '#FFFFFF' : 'var(--color-text)'

    const SilaSymbol = () => (
        <div className={`relative flex-shrink-0 flex items-center justify-center rounded-[14px] shadow-sm border transition-all hover:scale-105 duration-300 ${sizeClasses[size].split(' ')[0]} ${sizeClasses[size].split(' ')[1]}`}
            style={{
                backgroundColor: isWhite ? 'rgba(255,255,255,0.1)' : 'var(--color-surface)',
                borderColor: isWhite ? 'rgba(255,255,255,0.2)' : 'var(--color-border)',
                boxShadow: isWhite ? 'none' : 'var(--shadow-sm)'
            }}>
            <svg
                viewBox="0 0 100 100"
                className="w-2/3 h-2/3"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Interlocking Link 1 */}
                <rect
                    x="15" y="15" width="45" height="45" rx="10"
                    stroke={primaryColor} strokeWidth="12"
                    transform="rotate(15 50 50)"
                />
                {/* Interlocking Link 2 */}
                <rect
                    x="40" y="40" width="45" height="45" rx="10"
                    stroke={isWhite ? 'rgba(255,255,255,0.6)' : 'var(--color-primary-dark)'}
                    strokeWidth="12"
                    transform="rotate(-15 50 50)"
                />
                {/* Center Connection Point */}
                {/* <circle cx="50" cy="50" r="7" fill={primaryColor} /> */}
            </svg>
        </div>
    )

    if (variant === 'icon') {
        return <SilaSymbol />
    }

    const textSizes = {
        sm: { main: 'text-xl', sub: 'text-[10px]' },
        md: { main: 'text-2xl', sub: 'text-[11px]' },
        lg: { main: 'text-3xl', sub: 'text-[14px]' },
        xl: { main: 'text-5xl', sub: 'text-[18px]' },
    }

    return (
        <div className={`flex items-center gap-4 ${className} ${size === 'xl' ? 'flex-col' : ''}`}>
            <SilaSymbol />
            <div className={`flex flex-col leading-none -mt-1 ${hideTextOnMobile ? 'hidden sm:flex' : 'flex'} ${size === 'xl' ? 'text-center' : ''}`}>
                <span
                    className={`${textSizes[size].main} font-black tracking-tighter`}
                    style={{ color: textColor, letterSpacing: '-0.04em' }}
                >
                    Sila
                </span>
                <span
                    className={`${textSizes[size].sub} font-black uppercase tracking-[0.25em] opacity-80 mt-1`}
                    style={{ color: textColor }}
                >
                    صلة
                </span>
            </div>
        </div>
    )
}

export default Logo
