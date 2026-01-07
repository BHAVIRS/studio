"use client";

interface TrustScoreGaugeProps {
  score: number;
}

export default function TrustScoreGauge({ score }: TrustScoreGaugeProps) {
  
  const getIndicatorColorClass = () => {
    if (score < 25) return "stroke-destructive";
    if (score < 60) return "stroke-primary";
    return "stroke-accent";
  };

  const getTextColorClass = () => {
    if (score < 25) return "text-destructive";
    if (score < 60) return "text-primary";
    return "text-accent";
  };

  const circumference = 2 * Math.PI * 45; // 2 * pi * r
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative h-48 w-48">
      <svg className="h-full w-full" viewBox="0 0 100 100">
        {/* Background track */}
        <circle
          className="stroke-current text-muted/30"
          strokeWidth="10"
          cx="50"
          cy="50"
          r="45"
          fill="transparent"
        />
        {/* Progress indicator */}
        <circle
          className={`stroke-current transition-all duration-1000 ease-out ${getIndicatorColorClass()}`}
          strokeWidth="10"
          strokeLinecap="round"
          cx="50"
          cy="50"
          r="45"
          fill="transparent"
          strokeDasharray={circumference}
          style={{ strokeDashoffset }}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-5xl font-bold font-headline ${getTextColorClass()}`}>{score}</span>
        <span className="text-sm font-medium text-muted-foreground">Trust Score</span>
      </div>
    </div>
  );
}
